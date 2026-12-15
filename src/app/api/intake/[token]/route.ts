import { after, NextResponse } from "next/server";
import { exportShape, missingRequired, parseAnswers, TOKEN } from "@/lib/intakeSchema";
import { getSession, saveSession } from "@/lib/intakeStore";
import { logEvent } from "@/lib/serverEvents";

const fail = (status: number, error: string, extra = {}) => NextResponse.json({ ok: false, error, ...extra }, { status });

/* Saves an intake draft, or completes it with {complete: true}. The token in
   the path is the only credential. Answers are never written to logs. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!TOKEN.test(token)) return fail(404, "not_found");

  const raw = await req.text();
  if (raw.length > 300_000) return fail(413, "too_large");
  let body: { answers_by_id?: unknown; complete?: unknown } | null;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "bad_request");
  }

  const parsed = parseAnswers(body?.answers_by_id);
  if (!parsed.ok) return fail(400, "invalid_answer", { id: parsed.id.slice(0, 20) });
  const complete = body?.complete === true;
  if (complete) {
    const missing = missingRequired(parsed.answers);
    if (missing.length) return fail(400, "missing_required", { missing });
  }

  const completedAt = complete ? new Date().toISOString() : null;
  try {
    if (!(await saveSession(token, parsed.answers, completedAt))) {
      return (await getSession(token)) ? fail(409, "already_completed") : fail(404, "not_found");
    }
  } catch (err) {
    console.error("intake save failed", err instanceof Error ? err.message : "unknown");
    return fail(502, "store_failed");
  }

  if (!completedAt) return NextResponse.json({ ok: true });
  after(() => logEvent({ event: "intake_complete", from: "intake" }));
  return NextResponse.json({ ok: true, export: exportShape(completedAt, parsed.answers) });
}
