// Supabase Edge Function: revenuecat-webhook
//
// Receives RevenueCat webhook events and upserts public.subscriptions.
// This is the single writer for the table — the client only reads.
//
// Auth: RevenueCat sends a static bearer token in the Authorization header,
// configured in the RC dashboard. We compare against REVENUECAT_WEBHOOK_SECRET
// with a constant-time compare (see verifyAuth).
//
// Sandbox filter: SANDBOX events are dropped silently in production. Flip
// WEBHOOK_ACCEPT_SANDBOX=true temporarily during dev to accept them.
//
// Idempotency: writes are shaped as upserts against current state, so a
// redelivered event is a no-op. No dedup table for v1. Out-of-order
// delivery (stale event landing after a fresh one) is accepted; measure
// before hardening — RC's own SLO is <1% out-of-order.
//
// Required env vars (set via `supabase secrets set`):
//   - SUPABASE_URL                  (auto-populated)
//   - SUPABASE_SERVICE_ROLE_KEY     (auto-populated — bypasses RLS)
//   - REVENUECAT_WEBHOOK_SECRET     (manually set; matches RC dashboard value)
// Optional:
//   - WEBHOOK_ACCEPT_SANDBOX        (any truthy value → sandbox events processed)
//
// Deploy: supabase functions deploy revenuecat-webhook --no-verify-jwt
// (--no-verify-jwt because RC doesn't send a Supabase JWT; we do our own
// bearer verification.)

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { posthogCapture, posthogSetPerson } from "../_shared/posthog.ts";

// ─── Types ──────────────────────────────────────────────────────────────

// Loops contact-update endpoint. See supabase/functions/loops-progress and
// backfill-loops-progress for the same URL / auth shape.
const LOOPS_UPDATE_URL = "https://app.loops.so/api/v1/contacts/update";

// Derives the four subscription-state Loops fields from a subscriptions
// row (post-upsert / post-partial-update state). Also used for the
// "no row exists" fallback (all defaults). Kept in-file rather than
// factored into a shared module because cross-function imports in
// Supabase Edge Functions add deploy complexity for a 20-line helper.
// Same shape is duplicated in backfill-loops-progress.
function deriveSubscriptionProps(row: Partial<SubRow> | null | undefined): {
  subscriptionStatus:           string;
  willRenew:                    boolean;
  subscriptionCurrentPeriodEnd: string | null;
  subscriptionPlatform:         string | null;
} {
  if (!row) {
    return {
      subscriptionStatus:           "none",
      willRenew:                    false,
      subscriptionCurrentPeriodEnd: null,
      subscriptionPlatform:         null,
    };
  }
  return {
    subscriptionStatus:           typeof row.status === "string" ? row.status : "none",
    willRenew:                    !!row.will_renew,
    subscriptionCurrentPeriodEnd: typeof row.current_period_end === "string" ? row.current_period_end : null,
    subscriptionPlatform:         typeof row.platform === "string" ? row.platform : null,
  };
}

// PATCHes the four subscription-state fields to the user's Loops contact.
// Fire-and-forget from the caller's perspective — a Loops outage should
// not fail the webhook back to RC (which would trigger a 24-hour retry
// storm for state RC already persisted successfully in our own DB).
// null email → user has no email (phone-only signup, deleted account,
// etc.) → nothing to update, silent no-op.
async function pushSubscriptionToLoops(
  email: string | null,
  row: Partial<SubRow> | null | undefined,
  loopsApiKey: string,
  userId: string | null = null,
): Promise<void> {
  if (!email) return;
  const derived = deriveSubscriptionProps(row);
  // Loops treats missing keys as "leave alone" and explicit null as
  // "clear". willRenew stays as a proper boolean (false is meaningful).
  // subscriptionCurrentPeriodEnd / subscriptionPlatform: send null when
  // unset so a subscription that ends and later returns to nothing is
  // reflected — user's contact shouldn't retain a stale period-end date
  // after the subscription is gone.
  const body: Record<string, unknown> = {
    email,
    subscriptionStatus:           derived.subscriptionStatus,
    willRenew:                    derived.willRenew,
    subscriptionCurrentPeriodEnd: derived.subscriptionCurrentPeriodEnd,
    subscriptionPlatform:         derived.subscriptionPlatform,
  };
  try {
    const res = await fetch(LOOPS_UPDATE_URL, {
      method: "POST",
      headers: {
        "Content-Type":  "application/json",
        "Authorization": `Bearer ${loopsApiKey}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      let errText = "";
      try { errText = await res.text(); } catch (_) {}
      console.warn(`[rc-webhook→loops] contact update failed: ${res.status} ${errText.slice(0, 200)}`);
    }
  } catch (e) {
    console.warn("[rc-webhook→loops] contact update threw:", e);
  }
  // Mirror the same subscription-state fields into PostHog as person
  // props so Workflow segments can filter on subscriptionStatus /
  // willRenew / subscriptionCurrentPeriodEnd / subscriptionPlatform.
  if (userId) await posthogSetPerson(userId, body);
}

const LOOPS_EVENTS_URL = "https://app.loops.so/api/v1/events/send";

// Dispatches the cancellation side-effects for CANCELLATION / TRIAL_CANCELLED.
// Primary channel: a PostHog capture of `eventName` — the cancel emails now
// fire from PostHog Workflows, so this is what the email pipeline reads.
// Secondary channel: a Loops /events/send POST, kept as a legacy mirror
// while Loops workflows are paused. Loops is best-effort; its failure (or
// a missing LOOPS_API_KEY / missing email) must NOT suppress the PostHog
// event or the dedup stamp — a prior wiring made all three depend on
// Loops, which caused at least one past cancel to never trigger an email.
//
// Order:
//   1. BILLING_ERROR skip — RC fires CANCELLATION for payment-method
//      failures mid-period that aren't a user decision; those get the
//      billing-retry + grace-period flow, not a cancellation email.
//   2. 30-day dedup read on the loops_*_sent_at column — handles users
//      who cancel-uncancel-cancel within a billing cycle. Column name
//      is historical; it now gates BOTH the PostHog event and the Loops
//      send so the two channels stay in lock-step.
//   3. PostHog capture, unconditionally after guards 1+2.
//   4. Dedup column stamp, unconditionally after the PostHog capture.
//   5. Loops POST, only if LOOPS_API_KEY and email are present. Failure
//      is logged, never bubbled — PostHog has already been captured and
//      the dedup is already stamped.
// Return shape stays { sent, reason } as callers expect; `sent` reflects
// whether the PostHog event was dispatched.
async function pushCancellationEventToLoops(
  db: ReturnType<typeof createClient>,
  email: string | null,
  userId: string,
  eventName: "trial_cancelled" | "subscription_cancelled",
  dedupColumn: "loops_trial_cancelled_sent_at" | "loops_subscription_cancelled_sent_at",
  cancelReason: string | undefined,
  loopsApiKey: string,
  eventProps: {
    product_id:    string | null;
    period_type:   RCEvent["period_type"] | null;
    store:         RCEvent["store"] | null;
  },
): Promise<{ sent: boolean; reason?: string }> {
  if (cancelReason === "BILLING_ERROR") {
    console.log(`[rc-webhook→cancel] ${eventName} skipped — cancel_reason=BILLING_ERROR`, { userId });
    return { sent: false, reason: "billing_error" };
  }
  // Dedup read — shared between the PostHog capture and the Loops POST.
  try {
    const { data: row } = await db.from("subscriptions")
      .select(dedupColumn)
      .eq("user_id", userId)
      .maybeSingle();
    const lastSent = row && (row as Record<string, unknown>)[dedupColumn];
    if (typeof lastSent === "string") {
      const ageMs = Date.now() - new Date(lastSent).getTime();
      if (ageMs < 30 * 24 * 60 * 60 * 1000) {
        console.log(`[rc-webhook→cancel] ${eventName} skipped — dedup (last sent ${Math.floor(ageMs / 86400000)}d ago)`, { userId });
        return { sent: false, reason: "dedup_30d" };
      }
    }
  } catch (e) {
    // A failed dedup read shouldn't block the capture — worst case is a
    // duplicate event PostHog Workflow dedups via "fire once per
    // contact per N days". Log and continue.
    console.warn(`[rc-webhook→cancel] ${eventName} dedup read threw:`, e);
  }

  // 3. PostHog — primary. Runs regardless of Loops configuration, and
  // does not require an email. posthogCapture is fire-and-forget (its
  // own failures are logged inside the shared helper; a PostHog outage
  // will not throw back here). Anonymous RC IDs are skipped — they
  // never match auth.users and will never be a real recipient.
  if (userId.startsWith("$RCAnonymousID:")) {
    console.log("[rc-webhook] skipped PostHog for anonymous id", { userId, eventName });
  } else {
    await posthogCapture(userId, eventName, {
      product_id:    eventProps.product_id,
      period_type:   eventProps.period_type ?? null,
      store:         eventProps.store ?? null,
      cancel_reason: cancelReason ?? null,
    });
  }

  // 4. Stamp dedup column AFTER PostHog capture. Failure here is logged;
  // worst case the next CANCELLATION within 30 days re-fires PostHog (a
  // duplicate capture, deduped downstream by the Workflow).
  try {
    const patch: Record<string, unknown> = {};
    patch[dedupColumn] = new Date().toISOString();
    const { error } = await db.from("subscriptions")
      .update(patch)
      .eq("user_id", userId);
    if (error) {
      console.warn(`[rc-webhook→cancel] ${eventName} stamp ${dedupColumn} failed:`, error);
    }
  } catch (e) {
    console.warn(`[rc-webhook→cancel] ${eventName} stamp ${dedupColumn} threw:`, e);
  }

  // 5. Loops — secondary legacy mirror. Only attempted when both key
  // and email are set. Any failure is logged (which side failed) and
  // swallowed so PostHog / dedup stamp wins.
  if (!loopsApiKey) {
    console.log(`[rc-webhook→cancel] ${eventName} Loops skipped — no LOOPS_API_KEY`, { userId });
  } else if (!email) {
    console.log(`[rc-webhook→cancel] ${eventName} Loops skipped — no email on user`, { userId });
  } else {
    try {
      const res = await fetch(LOOPS_EVENTS_URL, {
        method: "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": `Bearer ${loopsApiKey}`,
        },
        body: JSON.stringify({ email, eventName, userId }),
      });
      if (!res.ok) {
        let errText = "";
        try { errText = await res.text(); } catch (_) {}
        console.warn(`[rc-webhook→cancel] ${eventName} Loops /events/send failed: ${res.status} ${errText.slice(0, 200)}`);
      }
    } catch (e) {
      console.warn(`[rc-webhook→cancel] ${eventName} Loops /events/send threw:`, e);
    }
  }

  return { sent: true };
}

// Looks up the email for a subscriber via the auth.users table. Uses
// service role (already the client's auth mode) which has direct read
// access to auth.users. Returns null when the user has no email (phone-
// only signup) — Loops PATCH is a no-op in that case.
async function getEmailForUser(
  db: ReturnType<typeof createClient>,
  userId: string,
): Promise<string | null> {
  try {
    const { data, error } = await (db.auth.admin.getUserById(userId) as unknown as Promise<{ data: { user: { email: string | null } | null } | null; error: unknown }>);
    if (error || !data || !data.user) return null;
    return data.user.email || null;
  } catch (e) {
    console.warn("[rc-webhook→loops] getUserById threw:", e);
    return null;
  }
}

// Not exhaustive — only fields we read. RC's event shape is documented at
// https://www.revenuecat.com/docs/integrations/webhooks/event-flows.
type RCEvent = {
  id: string;
  type: string;
  event_timestamp_ms?: number;
  app_user_id: string;
  original_app_user_id?: string;
  product_id?: string;
  entitlement_ids?: string[];
  period_type?: "TRIAL" | "NORMAL" | "INTRO" | "PROMOTIONAL";
  purchased_at_ms?: number;
  expiration_at_ms?: number;
  environment?: "SANDBOX" | "PRODUCTION";
  store?: "APP_STORE" | "PLAY_STORE" | "MAC_APP_STORE" | "AMAZON" | "PROMOTIONAL" | "STRIPE";
  transaction_id?: string;
  original_transaction_id?: string;
  original_purchase_date_ms?: number;
  is_family_share?: boolean;
  is_refund?: boolean;
  // cancel_reason: present on CANCELLATION / TRIAL_CANCELLED / EXPIRATION.
  // Documented values: UNSUBSCRIBE, BILLING_ERROR, DEVELOPER_INITIATED,
  // PRICE_INCREASE, CUSTOMER_SUPPORT, UNKNOWN, and auto-cancel variants
  // for trials. We only key off BILLING_ERROR (skip Loops send); all other
  // values are treated the same for email-firing purposes.
  cancel_reason?: string;
  // RC also sends price, currency, country_code, subscriber_attributes,
  // aliases, and offer/discount metadata. Deliberately omitted from this
  // type so no future edit accidentally references them — they should
  // never round-trip through our storage.
};

type SubRow = {
  user_id: string;
  entitlement: "paid";
  product_id: string | null;
  platform: "ios" | "android" | "grandfathered" | null;
  store_transaction_id: string | null;
  status: "active" | "trial" | "grace_period" | "billing_retry" | "canceled" | "expired" | "refunded";
  current_period_end: string | null;   // ISO-8601 for the JS client's implicit cast
  trial_end: string | null;
  will_renew: boolean;
  originally_purchased_at: string | null;
  raw_event: Record<string, unknown>;
  // Dedup stamps for the two Loops cancellation events. Written by
  // pushCancellationEventToLoops after a successful /events/send; read
  // on the next CANCELLATION / TRIAL_CANCELLED to skip re-firing within
  // 30 days. See migration 20261122150100_loops_cancellation_dedup.sql.
  loops_trial_cancelled_sent_at?: string | null;
  loops_subscription_cancelled_sent_at?: string | null;
};

// ─── Auth ───────────────────────────────────────────────────────────────

// Constant-time string compare to avoid timing leaks on the shared secret.
// TextEncoder + XOR-accumulate — Deno's crypto.subtle has no built-in
// constant-time compare, and this is short enough that a hand-rolled loop
// is fine.
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const ae = new TextEncoder().encode(a);
  const be = new TextEncoder().encode(b);
  let diff = 0;
  for (let i = 0; i < ae.length; i++) diff |= ae[i] ^ be[i];
  return diff === 0;
}

function verifyAuth(req: Request, secret: string): boolean {
  const header = req.headers.get("authorization") || "";
  return timingSafeEqual(header, secret);
}

// ─── Event helpers ──────────────────────────────────────────────────────

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function platformFor(store: RCEvent["store"]): SubRow["platform"] {
  if (store === "APP_STORE" || store === "MAC_APP_STORE") return "ios";
  if (store === "PLAY_STORE") return "android";
  if (store === "PROMOTIONAL") return "grandfathered";
  return null;
}

function toIso(ms: number | undefined | null): string | null {
  if (ms == null) return null;
  return new Date(ms).toISOString();
}

// Whitelist projection — debugging fields only. Never persist:
//   - subscriber_attributes (may contain $email / $phoneNumber / $displayName)
//   - aliases, original_app_user_id, app_user_id (row PK, no need to duplicate)
//   - price, currency, country_code (payment data, not debugging data —
//     product_id + store already tell us which SKU on which platform,
//     which is all we consult to diagnose a webhook write)
function stripToWhitelist(e: RCEvent): Record<string, unknown> {
  return {
    id:                      e.id,
    type:                    e.type,
    event_timestamp_ms:      e.event_timestamp_ms,
    product_id:              e.product_id,
    entitlement_ids:         e.entitlement_ids,
    period_type:             e.period_type,
    purchased_at_ms:         e.purchased_at_ms,
    expiration_at_ms:        e.expiration_at_ms,
    environment:             e.environment,
    store:                   e.store,
    transaction_id:          e.transaction_id,
    original_transaction_id: e.original_transaction_id,
    is_family_share:         e.is_family_share,
    is_refund:               e.is_refund,
  };
}

// ─── Event → row mapping ────────────────────────────────────────────────

// Full upserts (write every field). Used for events that describe complete
// subscription state: initial purchase, renewal, product change, etc.
function fullUpsert(e: RCEvent, status: SubRow["status"], willRenew: boolean): Partial<SubRow> {
  return {
    user_id:                 e.app_user_id,
    entitlement:             "paid",
    product_id:              e.product_id ?? null,
    platform:                platformFor(e.store),
    store_transaction_id:    e.original_transaction_id ?? null,
    status,
    current_period_end:      toIso(e.expiration_at_ms),
    trial_end:               e.period_type === "TRIAL" ? toIso(e.expiration_at_ms) : null,
    will_renew:              willRenew,
    originally_purchased_at: toIso(e.original_purchase_date_ms) ?? toIso(e.purchased_at_ms),
    raw_event:               stripToWhitelist(e),
  };
}

// Partial updates (write only the fields that change). Used for events
// that flip one boolean without describing full state — CANCELLATION,
// UNCANCELLATION, TRIAL_CANCELLED — where the rest of the row must
// survive untouched. Fires an UPDATE (not upsert) so missing rows fall
// through as no-ops rather than being created with empty defaults.
async function partialUpdate(
  db: ReturnType<typeof createClient>,
  userId: string,
  patch: Partial<SubRow>,
  rawEvent: Record<string, unknown>,
): Promise<{ error: unknown }> {
  return await db.from("subscriptions")
    .update({ ...patch, raw_event: rawEvent })
    .eq("user_id", userId);
}

async function handleEvent(
  db: ReturnType<typeof createClient>,
  e: RCEvent,
  loopsApiKey: string,
): Promise<{ status: number; body: Record<string, unknown> }> {
  const t = e.type;
  const raw = stripToWhitelist(e);

  // Post-write Loops PATCH: after any DB write, re-read the current row
  // and forward the four subscription-state fields to the user's Loops
  // contact. Runs after every successful upsert / partial update so the
  // Loops contact tracks the subscription lifecycle in real time —
  // cancels, expirations, refunds, renewals, all mirror through.
  const patchLoopsFromCurrentRow = async () => {
    if (!loopsApiKey) return;                                       // Loops disabled → skip
    const email = await getEmailForUser(db, e.app_user_id);
    if (!email) return;                                             // phone-only user, deleted, etc.
    const { data: latest } = await db.from("subscriptions")
      .select("status, will_renew, current_period_end, platform")
      .eq("user_id", e.app_user_id).maybeSingle();
    await pushSubscriptionToLoops(email, latest as Partial<SubRow> | null, loopsApiKey, e.app_user_id);
  };

  // Read-modify-write for the "flip one field" events.
  if (t === "CANCELLATION" || t === "TRIAL_CANCELLED") {
    const { error } = await partialUpdate(db, e.app_user_id, { will_renew: false }, raw);
    if (error) return { status: 500, body: { ok: false, where: "partialUpdate", type: t, error: String(error) } };
    await patchLoopsFromCurrentRow();
    // Cancellation email dispatch. TRIAL_CANCELLED OR
    // (CANCELLATION AND period_type=TRIAL) → trial_cancelled.
    // CANCELLATION AND period_type=NORMAL → subscription_cancelled.
    // Everything else (INTRO / PROMOTIONAL period_type variants) is
    // deliberately not emailed — unclear user intent, sub-1% volume.
    let eventName: "trial_cancelled" | "subscription_cancelled" | null = null;
    let dedupColumn: "loops_trial_cancelled_sent_at" | "loops_subscription_cancelled_sent_at" | null = null;
    if (t === "TRIAL_CANCELLED" || (t === "CANCELLATION" && e.period_type === "TRIAL")) {
      eventName = "trial_cancelled";
      dedupColumn = "loops_trial_cancelled_sent_at";
    } else if (t === "CANCELLATION" && e.period_type === "NORMAL") {
      eventName = "subscription_cancelled";
      dedupColumn = "loops_subscription_cancelled_sent_at";
    }
    let cancelResult: Record<string, unknown> = {};
    if (eventName && dedupColumn) {
      const email = await getEmailForUser(db, e.app_user_id);
      cancelResult = await pushCancellationEventToLoops(
        db, email, e.app_user_id, eventName, dedupColumn, e.cancel_reason, loopsApiKey,
        {
          product_id:  e.product_id ?? null,
          period_type: e.period_type ?? null,
          store:       e.store ?? null,
        },
      );
    } else {
      cancelResult = { sent: false, reason: "period_type_not_eligible", period_type: e.period_type ?? null };
    }
    return { status: 200, body: { ok: true, type: t, action: "will_renew=false", loops_event: cancelResult } };
  }
  if (t === "UNCANCELLATION") {
    const { error } = await partialUpdate(db, e.app_user_id, { will_renew: true }, raw);
    if (error) return { status: 500, body: { ok: false, where: "partialUpdate", type: t, error: String(error) } };
    await patchLoopsFromCurrentRow();
    return { status: 200, body: { ok: true, type: t, action: "will_renew=true" } };
  }

  // Full upserts for state-carrying events.
  let row: Partial<SubRow> | null = null;
  // Fires a `subscription_started` PostHog event AFTER the upsert succeeds.
  // Only true for brand-new purchases — INITIAL_PURCHASE and TRIAL_STARTED.
  // RENEWAL, TRIAL_CONVERTED, PRODUCT_CHANGE, SUBSCRIPTION_EXTENDED,
  // EXPIRATION etc. must NEVER set this: the Paid-welcome Workflow trigger
  // keys off this event and would re-welcome returning subscribers.
  let isNewPurchase = false;

  if (t === "INITIAL_PURCHASE" || t === "TRIAL_STARTED") {
    row = fullUpsert(e, e.period_type === "TRIAL" ? "trial" : "active", true);
    isNewPurchase = true;
  } else if (t === "NON_RENEWING_PURCHASE") {
    // Dashboard-granted promotional entitlements and lifetime grants
    // (and consumable one-off purchases) all surface as this event.
    // We only flip status to "active" when the entitlement RC sends
    // matches ours — a consumable grant on an unrelated entitlement
    // id shouldn't unlock the paywall. For a lifetime grant RC sends
    // expiration_at_ms = null, which fullUpsert stores as
    // current_period_end = null; the app treats status=active with a
    // null end as perpetually active.
    const ENT = "corpus_ideas_worth_knowing_premium";
    if (Array.isArray(e.entitlement_ids) && e.entitlement_ids.includes(ENT)) {
      row = fullUpsert(e, "active", false);
    } else {
      console.log("[rc-webhook] NON_RENEWING_PURCHASE for unrelated entitlement — dropped",
        { event_id: e.id, entitlement_ids: e.entitlement_ids });
      return { status: 200, body: { ok: true, type: t, action: "dropped-wrong-entitlement" } };
    }
  } else if (t === "RENEWAL" || t === "TRIAL_CONVERTED" || t === "PRODUCT_CHANGE" || t === "SUBSCRIPTION_EXTENDED") {
    row = fullUpsert(e, "active", true);
  } else if (t === "BILLING_ISSUE") {
    row = fullUpsert(e, "grace_period", true);   // still trying to renew
  } else if (t === "EXPIRATION") {
    row = fullUpsert(e, e.is_refund ? "refunded" : "expired", false);
  } else if (t === "SUBSCRIPTION_PAUSED") {
    row = fullUpsert(e, "canceled", false);
  } else if (t === "TEMPORARY_ENTITLEMENT_GRANT") {
    // Admin-granted access. Treat as grandfathered so the app knows this
    // wasn't a real store transaction and skips the manage-deeplink.
    row = { ...fullUpsert(e, "active", false), platform: "grandfathered" };
  } else if (t === "TRANSFER") {
    // Sub moved from one app_user_id to another. RC includes both in the
    // event, and we can't safely infer both directions from this shape
    // alone. Log and drop for now — rare, and the app can prompt the
    // user to hit "Restore purchases" if they lose access.
    console.warn("[rc-webhook] TRANSFER event received — not implemented", { event_id: e.id, from: e.original_app_user_id, to: e.app_user_id });
    return { status: 200, body: { ok: true, type: t, action: "dropped-unimplemented" } };
  } else if (t === "TEST" || t === "SUBSCRIBER_ALIAS") {
    // TEST fires from the RC dashboard's "Send test event" button.
    // SUBSCRIBER_ALIAS is legacy and no longer sent on new integrations.
    console.log("[rc-webhook] " + t + " event received — dropped", { event_id: e.id });
    return { status: 200, body: { ok: true, type: t, action: "dropped-noop" } };
  } else {
    // Unknown event type. RC ships new types over time; 5xx-ing on
    // unknown would trigger their retry storm for events we can't
    // handle. Log and 200.
    console.warn("[rc-webhook] unknown event type — dropped", { type: t, event_id: e.id });
    return { status: 200, body: { ok: true, type: t, action: "dropped-unknown" } };
  }

  // Preserve originally_purchased_at across subsequent events for the
  // same user. fullUpsert sets this field from e.original_purchase_date_ms
  // (or e.purchased_at_ms) on EVERY event, which incorrectly flips a
  // long-standing subscriber's "first purchase date" to the latest
  // RENEWAL timestamp. Dec 17 incident: a Sep 17 monthly subscriber and
  // a Dec 10 trial both looked like new buyers after a renewal landed.
  //
  // Read the existing row's originally_purchased_at BEFORE the upsert;
  // if set, keep it. Only fill when the row is new or the column is
  // null. No schema change — just a defensive select + overwrite.
  try {
    const { data: existing } = await db.from("subscriptions")
      .select("originally_purchased_at")
      .eq("user_id", e.app_user_id)
      .maybeSingle();
    const existingOp =
      existing && typeof (existing as Record<string, unknown>).originally_purchased_at === "string"
        ? (existing as Record<string, unknown>).originally_purchased_at as string
        : null;
    if (existingOp) {
      (row as Partial<SubRow>).originally_purchased_at = existingOp;
    }
  } catch (e2) {
    // A failed existing-row read is non-fatal: the upsert still carries
    // the (potentially wrong) new value from fullUpsert. Log so the
    // single-event drift is visible.
    console.warn("[rc-webhook] originally_purchased_at preserve-read threw:", e2);
  }

  const { error } = await db.from("subscriptions")
    .upsert(row as SubRow, { onConflict: "user_id" });
  if (error) return { status: 500, body: { ok: false, where: "upsert", type: t, error: String(error) } };
  await patchLoopsFromCurrentRow();
  // Fire the server-side purchase event for new buyers only. The client
  // also fires paywall_purchase_succeeded on a happy-path in-app purchase,
  // but at least one past Android purchase (Nov 8) never reached the client
  // event — the webhook is the authoritative "someone bought" signal, so
  // we mirror it to PostHog here too. The Paid-welcome Workflow can trigger
  // on either, with its own dedup. Anonymous RC IDs are skipped; they
  // never match auth.users and will never resolve to a real recipient.
  if (isNewPurchase) {
    if (e.app_user_id.startsWith("$RCAnonymousID:")) {
      console.log("[rc-webhook] skipped PostHog for anonymous id", { userId: e.app_user_id, eventName: "subscription_started" });
    } else {
      await posthogCapture(e.app_user_id, "subscription_started", {
        product_id:  e.product_id ?? null,
        period_type: e.period_type ?? null,
        store:       e.store ?? null,
        platform:    platformFor(e.store),
      });
    }
  }
  return { status: 200, body: { ok: true, type: t, action: "upserted" } };
}

// ─── Handler ────────────────────────────────────────────────────────────

serve(async (req: Request): Promise<Response> => {
  // RC posts JSON. No CORS needed — RC is server-to-server, not a browser.
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  // Auth.
  const secret = Deno.env.get("REVENUECAT_WEBHOOK_SECRET") ?? "";
  if (!secret) {
    console.error("[rc-webhook] REVENUECAT_WEBHOOK_SECRET not configured — refusing all requests");
    return new Response("Server misconfigured", { status: 500 });
  }
  if (!verifyAuth(req, secret)) {
    // 200 rather than 401 on purpose. A shared-secret mismatch is never
    // transient — retrying with the same wrong header will fail forever.
    // 401 would give RC a permanent retry storm for every event until a
    // human intervenes; 200 stops it. The log line is the alert channel
    // (and obscures the auth check from a probing attacker as a bonus).
    console.error("[rc-webhook] AUTH REJECTED — bearer token mismatch. Check REVENUECAT_WEBHOOK_SECRET vs the RC dashboard's Authorization Header Value.");
    return new Response(JSON.stringify({ ok: true, dropped: "auth" }), {
      status: 200, headers: { "Content-Type": "application/json" },
    });
  }

  // Parse body.
  let body: { event?: RCEvent; api_version?: string };
  try {
    body = await req.json();
  } catch (e) {
    console.error("[rc-webhook] malformed JSON", e);
    return new Response("Malformed JSON", { status: 400 });
  }
  const event = body.event;
  if (!event || typeof event !== "object" || !event.type || !event.app_user_id) {
    console.error("[rc-webhook] missing event/type/app_user_id");
    return new Response("Malformed event", { status: 400 });
  }

  // Sandbox filter. RC sends sandbox and production events to the same
  // URL by default; production should never grant entitlement from a
  // sandbox purchase. Flip WEBHOOK_ACCEPT_SANDBOX=true to allow them
  // during dev.
  if (event.environment === "SANDBOX" && !Deno.env.get("WEBHOOK_ACCEPT_SANDBOX")) {
    console.log("[rc-webhook] sandbox event dropped", { type: event.type, event_id: event.id });
    return new Response(JSON.stringify({ ok: true, dropped: "sandbox" }), {
      status: 200, headers: { "Content-Type": "application/json" },
    });
  }

  // Validate app_user_id shape. RC anonymous IDs look like $RCAnonymousID:...
  // and won't match auth.users. If we get one, the client hasn't wired
  // Purchases.logIn correctly — log + 200 rather than 5xx-ing.
  if (!UUID_RE.test(event.app_user_id)) {
    console.warn("[rc-webhook] non-UUID app_user_id — dropped", { app_user_id: event.app_user_id, type: event.type });
    return new Response(JSON.stringify({ ok: true, dropped: "non-uuid-app-user-id" }), {
      status: 200, headers: { "Content-Type": "application/json" },
    });
  }

  // Route.
  const db = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } },
  );

  // Loops API key: optional. If unset, the Loops PATCH after each write
  // is silently skipped. This lets the RC webhook keep functioning as
  // the sole writer to subscriptions even if Loops is temporarily
  // misconfigured or the key is being rotated — the subscriptions table
  // stays authoritative and correct; Loops just drifts until the key is
  // restored (and a subsequent state change re-syncs, or the backfill
  // Edge Function can be re-run).
  const loopsApiKey = Deno.env.get("LOOPS_API_KEY") ?? "";
  if (!loopsApiKey) {
    console.warn("[rc-webhook] LOOPS_API_KEY not set — Loops contact updates will be skipped");
  }

  try {
    const { status, body: respBody } = await handleEvent(db, event, loopsApiKey);
    return new Response(JSON.stringify(respBody), {
      status, headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("[rc-webhook] uncaught in handleEvent", e);
    return new Response(JSON.stringify({ ok: false, error: String(e) }), {
      status: 500, headers: { "Content-Type": "application/json" },
    });
  }
});
