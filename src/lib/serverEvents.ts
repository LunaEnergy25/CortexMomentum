import "server-only";
import { adminConfigured, adminFetch } from "@/lib/supabaseAdmin";
import { cleanTag, mapSrcAttribution } from "@/lib/utm";

export interface EventInput {
  event: "book_click" | "read_request_submitted" | "intake_complete";
  src?: unknown;
  utm_source?: unknown;
  utm_medium?: unknown;
  utm_campaign?: unknown;
  from?: unknown;
}

/* One funnel row in public.events. Holds no contact or client details.
   Never throws: a logging failure must not break the redirect or the form. */
export async function logEvent(e: EventInput): Promise<void> {
  if (!adminConfigured()) {
    console.warn("events: SUPABASE_SERVICE_ROLE_KEY is not set, not logged:", e.event);
    return;
  }
  const row = {
    event: e.event,
    ...mapSrcAttribution(cleanTag(e.src)),
    utm_source: cleanTag(e.utm_source),
    utm_medium: cleanTag(e.utm_medium),
    utm_campaign: cleanTag(e.utm_campaign),
    from: cleanTag(e.from),
    ts: new Date().toISOString(),
  };
  try {
    const res = await adminFetch("events", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(row) }, 3000);
    if (!res.ok) console.error("events: insert failed", res.status);
  } catch (err) {
    console.error("events: store unreachable", err instanceof Error ? err.name : "unknown");
  }
}
