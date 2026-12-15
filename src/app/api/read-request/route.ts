import { after, NextResponse } from "next/server";
import { ALERT_ONLY_KEY, READ_FROM_SOURCES, SECTORS, SEAT_BRIEFS } from "@/lib/sectors";
import { logEvent } from "@/lib/serverEvents";

/* One-page read requests. Inserts into Supabase public.site_read_requests with
   the public anon key: that role may only INSERT into this table (no SELECT, no
   other tables). Duplicate same-day requests from one contact are absorbed by a
   unique index. Each stored request also writes a funnel row to public.events
   (no contact details). If the env vars are missing, returns 503 and the form falls
   back to a prefilled email. */

const LIMITS = {
  sector: 80,
  decision: 500,
  contact: 200,
  source: 80,
  page: 300,
  utm_source: 80,
  utm_medium: 80,
  utm_campaign: 120,
  utm_content: 120,
} as const;
type Field = keyof typeof LIMITS;

/* `source` is chosen here, not trusted: known form sources only. */
const SOURCES = new Set<string>([
  ...READ_FROM_SOURCES,
  "baaja",
  "baaja-alert",
  "baaja-brief-alert",
]);
const SOURCE_PATTERN = /^(snapshot|thread)-[a-z0-9-]{1,60}$/;

const CONTACT = /^[^@\s]+@[^@\s]+\.[^@\s]+$|^(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\//i;

function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });

  // Measure the body itself: content-length is absent on chunked requests.
  const raw = await req.text();
  if (raw.length > 8192) {
    return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  const data = body as Record<string, unknown>;

  // Honeypot: hidden from people and from autofill; only bots fill it.
  if (clean(data.hp_field, 200)) return NextResponse.json({ ok: true });

  const row = Object.fromEntries(
    (Object.keys(LIMITS) as Field[]).map((f) => [f, clean(data[f], LIMITS[f]) || null]),
  ) as Record<Field, string | null>;

  const sectorOk = !!row.sector && (SECTORS.includes(row.sector) ||
      SEAT_BRIEFS.some((s) => s.key === row.sector) ||
      // Project-type-only alert signups: accepted for alert-only submissions.
      (row.sector === ALERT_ONLY_KEY && row.source === "baaja-alert"));
  const sourceOk = !!row.source && (SOURCES.has(row.source) || SOURCE_PATTERN.test(row.source));
  if (!sourceOk || !sectorOk || !row.contact || !CONTACT.test(row.contact)) {
    return NextResponse.json({ ok: false, error: "invalid_fields" }, { status: 400 });
  }

  // Date alerts go by email: a LinkedIn URL is accepted only for a brief-only request.
  if ((row.source === "baaja-alert" || row.source === "baaja-brief-alert") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.contact)) {
    return NextResponse.json({ ok: false, error: "invalid_fields" }, { status: 400 });
  }

  // Non-production submissions are marked so they stay out of real counts.
  if (row.source && process.env.VERCEL_ENV !== "production") {
    row.source = (row.source + "-preview").slice(0, LIMITS.source);
  }

  let res: Response;
  try {
    res = await fetch(`${url}/rest/v1/site_read_requests`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(row),
    });
  } catch (err) {
    console.error("read-request store unreachable", err);
    return NextResponse.json({ ok: false, error: "store_failed" }, { status: 502 });
  }
  // 409 = same contact already asked today; the first request stands.
  if (!res.ok && res.status !== 409) {
    // Status and Postgres code only: the error body can echo the submitted row.
    const code = await res.json().then((j) => j?.code).catch(() => undefined);
    console.error("read-request store failed", res.status, code);
    return NextResponse.json({ ok: false, error: "store_failed" }, { status: 502 });
  }
  if (res.ok) {
    after(() =>
      logEvent({
        event: "read_request_submitted",
        src: data.src,
        utm_source: row.utm_source,
        utm_medium: row.utm_medium,
        utm_campaign: row.utm_campaign,
        from: data.from,
      }),
    );
  }
  return NextResponse.json({ ok: true });
}
