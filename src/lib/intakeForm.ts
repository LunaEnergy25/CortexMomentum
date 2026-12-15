import { PRE_CONNECTED, QUESTIONS, type Question } from "@/content/intake/v42";
import type { Answer, Answers, ObjectValue } from "@/lib/intakeSchema";

/* Form state <-> stored answers. Pure, so a saved draft reloads exactly. */

export interface Field {
  mode: "answer" | "use_default" | "skipped";
  text: string;
  choice: string;
  picks: string[];
  parts: Record<string, string>; // q4, q6, q28 single values, as typed
  lists: Record<string, string[]>; // q28 checklists
  note: string;
}
export type Fields = Record<string, Field>;

export const emptyField = (): Field => ({ mode: "answer", text: "", choice: "", picks: [], parts: {}, lists: {}, note: "" });

const SEP: Record<string, string> = { Q3: " — target: ", Q27: " — " };
const DETAILS = "Details: ";
const TEXT_PARTS = ["status_pill", "source_mode", "owner"];

export const isPreConnected = (f: Fields) => f.Q1?.mode === "answer" && f.Q1.picks.includes(PRE_CONNECTED);

/** Fallback questions drop out once the file is shared, or when the workspace is already connected. */
export function isAutoSkipped(q: Question, f: Fields): boolean {
  const needle = q.skipIfShared;
  if (!needle || f.Q1?.mode !== "answer") return false;
  return isPreConnected(f) || f.Q1.picks.some((p) => p.includes(needle));
}

function objectValue(f: Field): ObjectValue | null {
  const out: ObjectValue = {};
  for (const [k, v] of Object.entries(f.parts)) {
    const t = v.trim();
    if (!t) continue;
    if (TEXT_PARTS.includes(k)) out[k] = t;
    else if (Number.isFinite(Number(t)) && Number(t) >= 0) out[k] = Number(t);
  }
  for (const [k, v] of Object.entries(f.lists)) if (v.length) out[k] = v;
  return Object.keys(out).length ? out : null;
}

function valueOf(q: Question, f: Field): Answer["value"] | null {
  const text = f.text.trim();
  switch (q.kind) {
    case "check":
      return f.picks.length ? f.picks : null;
    case "check_para":
      return f.picks.length || text ? [...f.picks, ...(text ? [DETAILS + text] : [])] : null;
    case "mc":
      return f.choice || null;
    case "mc_short":
      return f.choice ? f.choice + (text ? SEP[q.id] + text : "") : null;
    case "q4":
    case "q6":
    case "q28":
      return objectValue(f);
    default:
      return text || null;
  }
}

export function toAnswers(fields: Fields): Answers {
  const out: Answers = {};
  for (const q of QUESTIONS) {
    const f = fields[q.id] ?? emptyField();
    const note = f.note.trim();
    const extra = note ? { note } : {};
    const value = valueOf(q, f);
    if (isAutoSkipped(q, fields) || f.mode === "skipped") out[q.id] = { status: "skipped", title: q.title, value: "", ...extra };
    else if (f.mode === "use_default") out[q.id] = { status: "use_default", title: q.title, value: "", ...extra };
    else if (value !== null) out[q.id] = { status: "answered", title: q.title, value, ...extra };
    else if (note) out[q.id] = { status: "blank", title: q.title, value: "", ...extra };
  }
  return out;
}

export function fromAnswers(answers: Answers): Fields {
  const fields: Fields = {};
  for (const q of QUESTIONS) {
    const f = emptyField();
    fields[q.id] = f;
  }
  for (const q of QUESTIONS) {
    const f = fields[q.id];
    const a = answers[q.id];
    if (!a) continue;
    f.note = a.note ?? "";
    // Q1 comes first in QUESTIONS, so an automatic skip is recomputed here, not restored as the client's choice.
    if (a.status === "use_default" || (a.status === "skipped" && !isAutoSkipped(q, fields))) f.mode = a.status;
    if (a.status !== "answered") continue;
    const v = a.value;
    if (Array.isArray(v)) {
      const details = q.kind === "check_para" ? v.find((x) => x.startsWith(DETAILS)) : undefined;
      f.picks = v.filter((x) => x !== details);
      f.text = details ? details.slice(DETAILS.length) : "";
    } else if (typeof v === "object") {
      for (const [k, x] of Object.entries(v)) {
        if (Array.isArray(x)) f.lists[k] = x;
        else f.parts[k] = String(x);
      }
    } else if (q.kind === "mc") f.choice = v;
    else if (q.kind === "mc_short") {
      const at = v.indexOf(SEP[q.id]);
      f.choice = at < 0 ? v : v.slice(0, at);
      f.text = at < 0 ? "" : v.slice(at + SEP[q.id].length);
    } else f.text = v;
  }
  return fields;
}
