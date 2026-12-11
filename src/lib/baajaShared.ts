/* Pure pieces of the BAAJA data model: no JSON import, so client components
   can use them without pulling the data files into the browser bundle. */

export interface Seat { id: string; label: string }
export interface Sector { id: string; label: string; count: number }
export interface Gate {
  id: string;
  date: string;
  dateLabel: string;
  title: string;
  status: string;
  statusAsOf: string;
  seats: string[];
  reopens?: Record<string, string[] | string>;
}
export interface NotDecided {
  id: string;
  section: string;
  provision: string;
  plainTitle?: string | null;
  movingClass: string;
  agency: string;
  deadlineLabel: string | null;
  nextDateLabel?: string | null;
  nextActor?: string | null;
}
export interface Source { id: string; seat?: string; seats?: string[]; label: string; url?: string | null; group?: string }
export interface TextVersion { id: string; text: string }
/* An extra dated entry on a provision: `note` says what happens, `label` is the date as written. */
export interface DatedEntry { date?: string; label?: string; dateLabel?: string; note?: string }
/* The date part of an entry. When the date label ends with ", for {condition}"
   and the same condition is already in the note, the repeat is dropped. */
export function entryDate(e: DatedEntry): string {
  const when = e.dateLabel ?? e.label ?? e.date ?? "";
  const what = e.note ?? (e.dateLabel ? e.label : undefined);
  const i = when.indexOf(", for ");
  if (what && i > 0) {
    const tail = when.slice(i + 6).trim();
    if (tail && what.includes(tail)) return when.slice(0, i);
  }
  return when;
}
export function entryText(e: DatedEntry): string {
  const what = e.note ?? (e.dateLabel ? e.label : undefined);
  return what ? `${what} ${entryDate(e)}` : entryDate(e);
}

export interface ReadLine { rowId?: string; text: string; medium?: boolean; ledger?: string[] }
/* Older exports used plain strings; both shapes are accepted. */
export interface SectorRead { lines?: (ReadLine | string)[]; nextDate?: ReadLine | string | null; nextDateNote?: string }

export const asLine = (l: ReadLine | string): ReadLine => (typeof l === "string" ? { text: l } : l);

/* A long gate title that is really a run of items becomes a short lead plus a
   list. Split on "; ", and on ", " only inside a part with 3+ commas, so a
   phrase with a single comma is never cut mid-thought. */
export function titleItems(title: string): string[] | null {
  if (title.length <= 140) return null;
  const items = title
    .split("; ")
    .flatMap((p) => ((p.match(/, /g) || []).length >= 3 ? p.split(", ") : [p]))
    .map((x) => x.trim())
    .filter(Boolean);
  return items.length >= 3 ? items : null;
}
export interface Provision {
  id: string;
  anchor: string;
  section: string;
  title: string;
  provision: string;
  plainTitle?: string | null;
  whatChanges: string;
  who: string;
  agency: string;
  sectors: string[];
  effective: string;
  effectClass: string;
  movingClass: string;
  noLabel: boolean;
  deadlineDate: string | null;
  deadlineLabel: string | null;
  deadlineWhat?: string | null;
  clockKind: string | null;
  /* Optional extra dates (a separate filing or deliverable date). Shape read generically. */
  deliverables?: DatedEntry[];
  effectDates?: DatedEntry[];
}
export const MOVING_LABEL: Record<string, string> = {
  rulemaking: "Depends on rulemaking",
  courts: "Depends on courts",
  appropriations: "Depends on appropriations",
  guidance: "Depends on guidance",
};

export function effectLabel(p: Provision): string {
  if (p.noLabel) return "Our reading of the text";
  switch (p.effectClass) {
    case "on_enactment":
      return "Takes effect on enactment (Dec 3, 2026)";
    case "on_enactment_deliverable":
      if (p.clockKind === "per_project") return "Takes effect on enactment; clocks run per project or application";
      if (p.clockKind === "recurring") return "Takes effect on enactment; recurring clock";
      if (p.deadlineLabel) return `Takes effect on enactment; ${p.deadlineWhat || "agency deliverable due"} ${p.deadlineLabel}`;
      return "Takes effect on enactment";
    case "recurring":
      return "Takes effect on enactment; recurring clock";
    case "conditional":
      return `Applies to: ${p.effective}`;
    case "later_date":
      return (p.effectDates?.length ?? 0) > 1 ? "Takes effect later" : `Takes effect later: ${p.deadlineWhat ? p.deadlineWhat + " " : ""}${p.deadlineLabel ?? p.effective}`;
    default:
      return "Our reading of the text";
  }
}

export function movingLabel(p: Provision): string | null {
  return MOVING_LABEL[p.movingClass] ?? null;
}

/* Provision title for display: the plain-language title when the data has
   one, else the shorthand with arrows spelled out. */
export function cleanTitle(plain: string | null | undefined, fallback: string): string {
  return (plain || fallback).replace(/\s*->\s*/g, " to ");
}


export const STANDING_LINE = "This page describes what the enacted text provides. It is not legal advice.";
export const APPLICATION_LINE = "How it applies to a specific project is a question for the statute itself and for counsel.";
export const LAW_LINE_DEFAULT =
  "BAAJA is the Bipartisan American Affordability and Jobs Act (H.R. 2347), signed December 3, 2026.";
export const CALL_LINE =
  "A 20 minute call can cover what is not on this page: what we would ask the buyers on the other side of your gate, and what their answers would change.";

/* Source ids of a line, as one comparable key (empty when the line has none). */
export function citeKey(ledger?: string[]): string {
  return ledger && ledger.length ? [...ledger].sort().join(",") : "";
}

/* A source link is only a link when it points past the site root. */
export function usableUrl(url?: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.pathname.replace(/\//g, "") || u.search ? url : null;
  } catch {
    return null;
  }
}

/* Short label wording shown under "What the labels mean" (exact strings). */
export const LABEL_KEY: string[] = [
  "Takes effect on enactment: the text sets no later date or condition. It does not say whether an agency has acted.",
  "Depends on courts: the provision changes how or when a court reviews a decision, or its reach turns on how courts read it.",
  "Depends on rulemaking, appropriations or guidance: the text leaves the next step to an agency or to Congress.",
  "Our reading of the text: the wording leaves room for more than one reading; this is ours.",
];
