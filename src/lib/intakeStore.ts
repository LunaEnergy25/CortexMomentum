import "server-only";
import { intakeFetch } from "@/lib/supabaseAdmin";
import { TOKEN, type Answers } from "@/lib/intakeSchema";

export interface IntakeSession {
  preseed: Record<string, unknown>;
  answers_by_id: Answers;
  status: string;
}

/** The session for a token, or null when the token is malformed, unknown or expired. Throws if the store fails. */
export async function getSession(token: string): Promise<IntakeSession | null> {
  if (!TOKEN.test(token)) return null;
  const now = encodeURIComponent(new Date().toISOString());
  const res = await intakeFetch(`intake_sessions?token=eq.${token}&expires_at=gt.${now}&select=preseed,answers_by_id,status`);
  if (!res.ok) throw new Error(`intake store read failed: ${res.status}`);
  const rows = (await res.json()) as IntakeSession[];
  return rows[0] ?? null;
}

/** Saves answers. False when the session is unknown, expired or already completed. Throws if the store fails. */
export async function saveSession(token: string, answers: Answers, completedAt: string | null): Promise<boolean> {
  const now = new Date().toISOString();
  const filter = `token=eq.${token}&status=neq.completed&expires_at=gt.${encodeURIComponent(now)}`;
  const res = await intakeFetch(`intake_sessions?${filter}&select=status`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      answers_by_id: answers,
      updated_at: now,
      ...(completedAt ? { status: "completed", completed_at: completedAt } : {}),
    }),
  });
  if (!res.ok) throw new Error(`intake store write failed: ${res.status}`);
  return ((await res.json()) as unknown[]).length > 0;
}
