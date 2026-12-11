import trackerJson from "@/content/baaja/tracker.json";
import provisionsJson from "@/content/baaja/provisions.json";
import quotesJson from "@/content/baaja/quotes.json";
import type { Gate, NotDecided, Provision, Seat, Sector, SectorRead, Source, TextVersion } from "./baajaShared";

import { LAW_LINE_DEFAULT, asLine } from "./baajaShared";

export * from "./baajaShared";

/* Data for the BAAJA pages (/interconnect/baaja). The JSON files in
   src/content/baaja are exports from the assessment workspace: read-only here,
   replaced wholesale when a new export lands. Optional blocks (sectorReads,
   gate reopens) render only when an export includes them. */

interface Tracker {
  meta: { asOf: string; lastChecked: string; dateModified: string; title: string; dek: string; lawLine?: string };
  changelog?: { date: string; text: string }[];
  seats: Seat[];
  gates: Gate[];
  notDecided: NotDecided[];
  sources: Source[];
  textVersion: TextVersion[];
  sectors: Sector[];
  sectorReads?: Record<string, SectorRead>;
  seatNotes?: Record<string, { text: string; label?: string; ledger?: string[] }[]>;
  priorOrders?: { text: string; section?: string; ledger?: string[] }[];
}

export const tracker = trackerJson as unknown as Tracker;
export const provisions = provisionsJson as unknown as Provision[];
export const quotes = quotesJson as unknown as Record<string, string>;

export const BAAJA_PATH = "/interconnect/baaja";
export const SITE = "https://www.cortexmomentum.com";
export const CAL_HOST = "www.cortexmomentum.com";

/* The one descriptive sentence from each seat brief (About block). */
export const SEAT_ABOUT: Record<string, string> = {
  utility: "Before FERC publishes its pricing proposal, the open question for a utility team is which firm and nonfirm terms its large load customers would accept. That is the question we would put to them.",
  developer: "The dates on this page change what offtakers, utilities and host agencies can commit to. We would ask the ones across the table from your projects what moves for them, and when.",
  datacenter: "FERC's pricing proposal changes what a serving utility can offer a large load. We would ask utilities and power partners in your markets how they read it before the terms harden.",
  vendor: "Each date here reopens a buying decision at a utility or a data center. We would ask those buyers which of them touch your product, and what they would need to see.",
};

export const NOT_DECIDED_GROUPS: { key: string; heading: string }[] = [
  { key: "rulemaking", heading: "Waiting on rulemaking" },
  { key: "appropriations", heading: "Waiting on appropriations" },
  { key: "guidance", heading: "Waiting on guidance" },
];

export function sectorLabel(id: string): string {
  return tracker.sectors.find((s) => s.id === id)?.label ?? id;
}

export const provisionById: Record<string, Provision> = Object.fromEntries(provisions.map((p) => [p.id, p]));

export function reopensFor(gate: Gate, seat: string): string[] {
  const v = gate.reopens?.[seat];
  if (!v) return [];
  return Array.isArray(v) ? v.filter(Boolean) : [v];
}

export function hasAnyReopens(): boolean {
  return tracker.gates.some((g) => tracker.seats.some((s) => reopensFor(g, s.id).length > 0));
}

export function sectorReadsPresent(): boolean {
  const r = tracker.sectorReads;
  return !!r && Object.values(r).some((x) => (x.lines && x.lines.length) || x.nextDate);
}

export function gatesFor(seat: string): Gate[] {
  const sorted = [...tracker.gates].sort((a, b) => a.date.localeCompare(b.date));
  return seat ? sorted.filter((g) => g.seats.length === 0 || g.seats.includes(seat)) : sorted;
}

/* Next three gates on or after the data as-of date. */
export function nextGates(seat: string): Gate[] {
  return gatesFor(seat).filter((g) => g.date >= tracker.meta.asOf).slice(0, 3);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

export function calHref(seat: string, scheme: "webcal" | "https"): string {
  const file = seat || "all";
  return scheme === "webcal" ? `webcal://${CAL_HOST}/baaja/cal/${file}.ics` : `${SITE}/baaja/cal/${file}.ics`;
}

/* Tailwind needs literal class names, so the data-attribute variants are
   spelled out. Wrapper: <div id="baaja-root" class="group/baaja" data-seat data-sector>. */
const HIDE_SEAT: Record<string, string> = {
  utility: "group-data-[seat=utility]/baaja:hidden",
  developer: "group-data-[seat=developer]/baaja:hidden",
  datacenter: "group-data-[seat=datacenter]/baaja:hidden",
  vendor: "group-data-[seat=vendor]/baaja:hidden",
};
const SHOW_SEAT: Record<string, string> = {
  utility: "group-data-[seat=utility]/baaja:block",
  developer: "group-data-[seat=developer]/baaja:block",
  datacenter: "group-data-[seat=datacenter]/baaja:block",
  vendor: "group-data-[seat=vendor]/baaja:block",
};
const HIDE_SECTOR: Record<string, string> = {
  transmission: "group-data-[sector=transmission]/baaja:hidden",
  wind: "group-data-[sector=wind]/baaja:hidden",
  solar: "group-data-[sector=solar]/baaja:hidden",
  geothermal: "group-data-[sector=geothermal]/baaja:hidden",
  storage: "group-data-[sector=storage]/baaja:hidden",
  gas_pipeline: "group-data-[sector=gas_pipeline]/baaja:hidden",
  data_center: "group-data-[sector=data_center]/baaja:hidden",
  hydro: "group-data-[sector=hydro]/baaja:hidden",
  oil_gas: "group-data-[sector=oil_gas]/baaja:hidden",
  nuclear: "group-data-[sector=nuclear]/baaja:hidden",
  mining: "group-data-[sector=mining]/baaja:hidden",
  manufacturing: "group-data-[sector=manufacturing]/baaja:hidden",
};
const SHOW_SECTOR: Record<string, string> = {
  transmission: "group-data-[sector=transmission]/baaja:block",
  wind: "group-data-[sector=wind]/baaja:block",
  solar: "group-data-[sector=solar]/baaja:block",
  geothermal: "group-data-[sector=geothermal]/baaja:block",
  storage: "group-data-[sector=storage]/baaja:block",
  gas_pipeline: "group-data-[sector=gas_pipeline]/baaja:block",
  data_center: "group-data-[sector=data_center]/baaja:block",
  hydro: "group-data-[sector=hydro]/baaja:block",
  oil_gas: "group-data-[sector=oil_gas]/baaja:block",
  nuclear: "group-data-[sector=nuclear]/baaja:block",
  mining: "group-data-[sector=mining]/baaja:block",
  manufacturing: "group-data-[sector=manufacturing]/baaja:block",
};

/** Visible by default; hidden once a seat outside `seats` is chosen. */
export function hideUnlessSeat(seats: string[]): string {
  if (seats.length === 0) return "";
  return tracker.seats.filter((s) => !seats.includes(s.id)).map((s) => HIDE_SEAT[s.id]).join(" ");
}
/** Hidden by default; shown when `seat` is chosen (with JS off, stays hidden). */
export function showOnlySeat(seat: string): string {
  return `hidden ${SHOW_SEAT[seat]}`;
}
export function hideUnlessSector(sectors: string[]): string {
  if (sectors.length === 1 && sectors[0] === "all") return "";
  return Object.keys(HIDE_SECTOR).filter((id) => !sectors.includes(id)).map((id) => HIDE_SECTOR[id]).join(" ");
}
export function showOnlySector(sector: string): string {
  return `hidden ${SHOW_SECTOR[sector]}`;
}

export const lawLine = tracker.meta.lawLine ?? LAW_LINE_DEFAULT;

/* First changelog date, else the as-of date. */
export const datePublished =
  (tracker.changelog ?? []).map((c) => c.date).sort()[0] ?? tracker.meta.asOf;

function shortHash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36).slice(0, 6);
}

/* Which copy a reader saw: data date plus a short hash of the sector-read text. */
export const copyVersion = `${tracker.meta.dateModified}-${shortHash(JSON.stringify(tracker.sectorReads ?? {}))}`;
export const trackEnv = process.env.VERCEL_ENV === "production" ? "production" : "preview";

/* Seat-level sentences with no date (optional in the data). */
export function seatNotesFor(seat: string): { label: string; text: string }[] {
  const n = (tracker as { seatNotes?: Record<string, { text?: unknown; label?: unknown }[]> }).seatNotes?.[seat];
  if (!Array.isArray(n)) return [];
  return n
    .filter((x) => typeof x?.text === "string" && (x.text as string).trim() !== "")
    .map((x) => ({
      label: typeof x.label === "string" && x.label.trim() !== "" ? x.label : "No dated gate",
      text: x.text as string,
    }));
}

/* Project types a gate is tied to: a gate id cited by that type's own read
   (its lines or its next date). The general read ("all") does not count. */
const GATE_ID = /^G\d{3}$/;
const gateSectorMap: Record<string, string[]> = {};
for (const [sector, r] of Object.entries(tracker.sectorReads ?? {})) {
  if (sector === "all") continue;
  const lines = [...(r.lines ?? []).map(asLine), ...(r.nextDate ? [asLine(r.nextDate)] : [])];
  for (const l of lines) {
    for (const id of l.ledger ?? []) {
      if (GATE_ID.test(id) && !(gateSectorMap[id] ??= []).includes(sector)) gateSectorMap[id].push(sector);
    }
  }
}
export function gateSectors(gateId: string): string[] {
  return gateSectorMap[gateId] ?? [];
}

export function priorOrdersList(): { text: string; section: string; ledger: string[] }[] {
  const n = tracker.priorOrders;
  if (!Array.isArray(n)) return [];
  return n
    .filter((x) => typeof x?.text === "string" && x.text.trim() !== "")
    .map((x) => ({ text: x.text, section: typeof x.section === "string" ? x.section : "", ledger: Array.isArray(x.ledger) ? x.ledger : [] }));
}
