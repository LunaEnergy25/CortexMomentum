/* Intake v4.2 answer contract, shared by the form and the API route. The same
   shape is read by gtm/ledger.py from-survey; ids never change. */

export const SCHEMA_VERSION = "4.2";
export const QID = /^Q([1-9]|[12][0-9]|3[0-2])[a-z]?$/;
export const TOKEN = /^[A-Za-z0-9_-]{43}$/; // 32 random bytes, base64url

const STATUSES = ["answered", "use_default", "skipped", "blank"] as const;
export type Status = (typeof STATUSES)[number];

export type ObjectValue = Record<string, string | number | string[]>;
export type AnswerValue = string | string[] | ObjectValue;
export interface Answer {
  status: Status;
  title: string;
  value: AnswerValue;
  note?: string;
}
export type Answers = Record<string, Answer>;

/* Must be answered before the form can be submitted. */
export const REQUIRED = ["Q3", "Q4", "Q7", "Q31", "Q32"];

/* Multi-part answers: one id, fixed keys. */
const OBJECT_KEYS: Record<string, Record<string, "string" | "number" | "list">> = {
  Q4: { status_pill: "string", monthly_outbound: "number", monthly_calls: "number", monthly_closes: "number", avg_cycle_days: "number" },
  Q6: { rapid_reads_per_mo: "number", sprints_or_accounts_per_mo: "number" },
  Q28: { source_mode: "string", cadence: "list", owner: "string", never_store: "list" },
};

const MAX_TEXT = 10000;
const isText = (v: unknown, max = MAX_TEXT): v is string => typeof v === "string" && v.length <= max;
const isList = (v: unknown): v is string[] => Array.isArray(v) && v.length <= 40 && v.every((x) => isText(x));
const isPlain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

function valueOk(id: string, status: Status, v: unknown): v is AnswerValue {
  if (status !== "answered") return v === "";
  const keys = Object.hasOwn(OBJECT_KEYS, id) ? OBJECT_KEYS[id] : null;
  if (!keys) return (isText(v) && v.trim() !== "") || (isList(v) && v.length > 0);
  if (!isPlain(v) || !Object.keys(v).length) return false;
  return Object.entries(v).every(([k, x]) => {
    const kind = Object.hasOwn(keys, k) ? keys[k] : null;
    if (kind === "number") return typeof x === "number" && Number.isFinite(x) && x >= 0;
    if (kind === "list") return isList(x);
    return kind === "string" && isText(x);
  });
}

/** Returns a clean copy, or the id of the first answer that breaks the contract. */
export function parseAnswers(input: unknown): { ok: true; answers: Answers } | { ok: false; id: string } {
  if (!isPlain(input)) return { ok: false, id: "" };
  const answers: Answers = {};
  for (const [id, a] of Object.entries(input)) {
    if (!QID.test(id) || !isPlain(a)) return { ok: false, id };
    const status = STATUSES.find((s) => s === a.status);
    const value = a.value ?? "";
    if (!status || !isText(a.title, 300) || !valueOk(id, status, value)) return { ok: false, id };
    if (a.note !== undefined && !isText(a.note)) return { ok: false, id };
    answers[id] = { status, title: a.title, value, ...(a.note ? { note: a.note } : {}) };
  }
  return { ok: true, answers };
}

export function missingRequired(answers: Answers): string[] {
  return REQUIRED.filter((id) => {
    const a = answers[id];
    if (a?.status !== "answered") return true;
    return id === "Q4" && !(isPlain(a.value) && a.value.status_pill);
  });
}

/** The file the operator saves as responses.json for gtm/ledger.py. */
export function exportShape(submittedAt: string, answers: Answers) {
  return { schema_version: SCHEMA_VERSION, submitted_at: submittedAt, answers_by_id: answers };
}

/** Stage 1 bullets shown next to a question, keyed by question id. */
export function preseedBullets(preseed: unknown, id: string): string[] {
  const v = isPlain(preseed) ? preseed[id] : null;
  if (typeof v === "string") return v.trim() ? [v] : [];
  return isList(v) ? v.filter((x) => x.trim()) : [];
}
