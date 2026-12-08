// PostHog server-side capture helpers shared by every Loops-mirroring
// Edge Function. Fire-and-forget: a PostHog outage must never fail the
// caller (which would reject a Loops sync back to the webhook trigger).
//
// Read POSTHOG_PROJECT_TOKEN from the runtime env. The token is the
// *public* project API key (phc_...), the same string the browser SDK
// uses. Missing env → skip silently with a one-line warning.
//
// distinct_id is always the Supabase auth.users uuid — matches what the
// client sets via posthog.identify(user.id) (index.html:59620 / 60823).
// Never pass email as distinct_id.

const POSTHOG_CAPTURE_URL = "https://us.i.posthog.com/capture/";
const TIMEOUT_MS = 5000;

export async function posthogCapture(
  distinctId: string,
  event: string,
  properties: Record<string, unknown> = {},
  setProps: Record<string, unknown> = {},
): Promise<void> {
  const token = Deno.env.get("POSTHOG_PROJECT_TOKEN");
  if (!token) {
    console.warn(`[posthog] POSTHOG_PROJECT_TOKEN not set — skipping event "${event}"`);
    return;
  }
  if (!distinctId) {
    console.warn(`[posthog] empty distinct_id — skipping event "${event}"`);
    return;
  }
  const body = {
    api_key: token,
    event,
    distinct_id: distinctId,
    properties: {
      ...properties,
      $set: setProps,
      $lib: "corpus-server",
    },
    timestamp: new Date().toISOString(),
  };
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(POSTHOG_CAPTURE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) {
      let errText = "";
      try { errText = (await res.text()).slice(0, 200); } catch (_) {}
      console.warn(`[posthog] capture "${event}" failed: ${res.status} ${errText}`);
    }
  } catch (e) {
    console.warn(`[posthog] capture "${event}" threw:`, e);
  } finally {
    clearTimeout(t);
  }
}

export async function posthogSetPerson(
  distinctId: string,
  setProps: Record<string, unknown>,
): Promise<void> {
  return posthogCapture(distinctId, "$set", {}, setProps);
}
