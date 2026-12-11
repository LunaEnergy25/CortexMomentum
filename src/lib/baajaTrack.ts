import posthog from "posthog-js";
import { readUtm } from "@/lib/utm";

/* Measurement for the BAAJA pages, on the site's existing PostHog client
   (memory persistence, no identify, no replay or autocapture changes).
   Every event carries the common props below. Nothing the reader typed is
   ever sent: the contact field never leaves the form, the gate answer is
   reduced to answered/length bucket, and a search term goes only if it passes
   safeSearchTerm(). */

type Props = Record<string, unknown>;

interface Ctx {
  page: "hub" | "provisions" | "";
  copyVersion: string;
  env: string;
  arrival: "query" | "hash" | "session" | "none";
  seat: string;
  sectors: string[];
}
const ctx: Ctx = { page: "", copyVersion: "", env: "", arrival: "none", seat: "", sectors: [] };

export function initCtx(p: Partial<Ctx>): void {
  Object.assign(ctx, p);
}

/* Current selection, for the common props. */
export function setSel(seat: string, sectors: string[]): void {
  ctx.seat = seat;
  ctx.sectors = [...sectors].sort();
}
export const getSel = () => ({ seat: ctx.seat, sectors: ctx.sectors });

/* The real client once initialised; no-op when PostHog is absent (no key). */
function live(): { capture: (n: string, p?: Props, o?: Props) => void } | null {
  const ph = posthog as unknown as { __loaded?: boolean; capture: (n: string, p?: Props, o?: Props) => void };
  if (ph.__loaded) return ph;
  const w = (window as unknown as { posthog?: { capture?: unknown } }).posthog;
  return w && typeof w.capture === "function" ? (w as unknown as { capture: (n: string, p?: Props, o?: Props) => void }) : null;
}

export function track(name: string, props: Props = {}, opts?: { beacon?: boolean }): void {
  const ph = live();
  if (!ph) return;
  ph.capture(
    name,
    {
      page: ctx.page,
      seat: ctx.seat || "all",
      sectors: ctx.sectors,
      copy_version: ctx.copyVersion,
      env: ctx.env,
      arrival: ctx.arrival,
      ...props,
      ...readUtm(),
    },
    opts?.beacon ? { transport: "sendBeacon" } : undefined,
  );
}

/* A search term is sent only when it is 3 to 40 characters with no "@" and no
   run of more than 4 digits; otherwise null. */
export function safeSearchTerm(raw: string): string | null {
  const t = raw.trim();
  if (t.length < 3 || t.length > 40 || t.includes("@") || /\d{5,}/.test(t)) return null;
  return t;
}

export const lengthBucket = (n: number) => (n === 0 ? "0" : n <= 20 ? "1-20" : n <= 80 ? "21-80" : "81+");

/* True while the browser is printing (details are opened for the printout,
   which should not count as a visitor opening them). */
export const printState = { active: false };

/* Details opened by the page itself (a deep-link hash) are not reader actions. */
export const quiet = { until: 0 };

export const SELECT_EVENT = "baaja:select";
export const ALERT_EVENT = "baaja:alert";
