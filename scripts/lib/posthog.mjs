// Node version of supabase/functions/_shared/posthog.ts. Same API,
// same contract: fire-and-forget, never throws, reads
// POSTHOG_PROJECT_TOKEN from process.env.

const POSTHOG_CAPTURE_URL = "https://us.i.posthog.com/capture/";
const TIMEOUT_MS = 5000;

export async function posthogCapture(distinctId, event, properties = {}, setProps = {}) {
  const token = process.env.POSTHOG_PROJECT_TOKEN;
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
    console.warn(`[posthog] capture "${event}" threw:`, e && e.message ? e.message : e);
  } finally {
    clearTimeout(t);
  }
}

export async function posthogSetPerson(distinctId, setProps) {
  return posthogCapture(distinctId, "$set", {}, setProps);
}
