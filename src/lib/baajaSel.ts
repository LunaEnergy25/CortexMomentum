/* Selection state shared by the two BAAJA pages: seat (one) and sectors (any
   number, comma list). Lives in the URL hash (replaceState only, never the
   query), mirrored in sessionStorage so moving between the hub and the
   provisions page keeps the choice. Client-side only. */

export type Hash = Record<string, string>;
const KEY = "baaja_sel";
const GATE_ID = /^G\d{3}$/;
const PROV_ID = /^P\d{3}$/;

/* Reads the hash: key=value pairs, or a bare gate (#G003) or provision (#P004) id. */
export function parseHash(raw: string = window.location.hash): Hash {
  const r = raw.replace(/^#/, "");
  if (!r) return {};
  if (GATE_ID.test(r)) return { gate: r };
  if (PROV_ID.test(r)) return { open: r };
  if (!r.includes("=")) return {};
  const out: Hash = {};
  for (const part of r.split("&")) {
    const i = part.indexOf("=");
    if (i > 0) {
      try {
        out[part.slice(0, i)] = decodeURIComponent(part.slice(i + 1));
      } catch {
        // malformed escape: skip the pair
      }
    }
  }
  return out;
}

export function serialize(h: Hash): string {
  return Object.entries(h)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%2C/g, ",")}`)
    .join("&");
}

/* Merges `patch` into the current hash, keeping keys it does not mention. */
export function setHash(patch: Hash): void {
  const s = serialize({ ...parseHash(), ...patch });
  window.history.replaceState(null, "", window.location.pathname + window.location.search + (s ? `#${s}` : ""));
}

export function store(seat: string, sectors: string[]): void {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ seat, sector: sectors.join(",") }));
  } catch {
    // storage blocked: the hash still carries the choice
  }
}

function stored(): { seat: string; sector: string } {
  try {
    return JSON.parse(window.sessionStorage.getItem(KEY) || "{}");
  } catch {
    return { seat: "", sector: "" };
  }
}

const list = (v: string | null | undefined, valid: string[]) =>
  (v || "").split(",").map((x) => x.trim()).filter((x) => valid.includes(x));

/* Arrival order: ?seat=&sector= (read once), then the hash, then sessionStorage. */
export function initialSelection(validSeats: string[], validSectors: string[]): { seat: string; sectors: string[] } {
  const q = new URLSearchParams(window.location.search);
  const h = parseHash();
  const st = stored();
  const seatRaw = q.get("seat") || h.seat || st.seat || "";
  const sectorRaw = q.get("sector") || h.sector || st.sector || "";
  return { seat: validSeats.includes(seatRaw) ? seatRaw : "", sectors: list(sectorRaw, validSectors) };
}

/* Hash fragment (with "#") that carries the current choice to the other page. */
export function carryHash(extra: Hash = {}): string {
  const h = parseHash();
  const s = serialize({ seat: h.seat || stored().seat || "", sector: h.sector || stored().sector || "", ...extra });
  return s ? `#${s}` : "";
}

/* Union filter used on both pages: no selection shows everything; otherwise a
   row shows when it names any selected sector or is general (tagged only "all"). */
export function matchesSectors(sectors: string[], selected: string[]): boolean {
  if (selected.length === 0) return true;
  if (sectors.length === 1 && sectors[0] === "all") return true;
  return sectors.some((s) => selected.includes(s));
}

/* Hub: toggles `hidden` on server-rendered blocks that carry data attributes.
   With JavaScript off nothing is hidden. */
export function applyHubSectors(selected: string[]): void {
  const root = document.getElementById("baaja-root");
  if (!root) return;
  root.querySelectorAll<HTMLElement>("[data-sectors]").forEach((el) => {
    el.hidden = !matchesSectors((el.dataset.sectors || "").split(" ").filter(Boolean), selected);
  });
  root.querySelectorAll<HTMLElement>("[data-read-sector]").forEach((el) => {
    el.hidden = !selected.includes(el.dataset.readSector || "");
  });
  root.querySelectorAll<HTMLElement>("[data-read-all],[data-read-hint]").forEach((el) => {
    el.hidden = selected.length > 0;
  });
  root.querySelectorAll<HTMLElement>("[data-group]").forEach((g) => {
    const rows = Array.from(g.querySelectorAll<HTMLElement>("li[data-sectors]"));
    const shown = rows.filter((r) => !r.hidden).length;
    g.hidden = shown === 0;
    g.querySelectorAll<HTMLElement>("[data-count]").forEach((c) => (c.textContent = String(shown)));
  });
  mergeShared(selected);
  applyNextUp(selected);
}

/* Next up strip: per seat, several candidate gates are rendered. With project
   types chosen, show the earliest candidate tied to one of them; otherwise (or
   if none is) the default one. */
export function applyNextUp(selected: string[]): void {
  const root = document.getElementById("baaja-root");
  if (!root) return;
  const bySeat = new Map<string, HTMLElement[]>();
  root.querySelectorAll<HTMLElement>("[data-nextup-variant]").forEach((el) => {
    const k = el.dataset.nextupSeat ?? "";
    bySeat.set(k, [...(bySeat.get(k) ?? []), el]);
  });
  bySeat.forEach((variants) => {
    const hit = selected.length
      ? variants.find((v) => (v.dataset.gateSectors || "").split(" ").some((s) => s && selected.includes(s)))
      : undefined;
    const pick = hit ?? variants.find((v) => v.dataset.nextupDefault === "1") ?? variants[0];
    variants.forEach((v) => {
      v.hidden = v !== pick;
    });
  });
}

/* Carry links: data-carry="/path" (optional data-open="P004") get the current
   choice appended as a hash. */
export function updateCarryLinks(): void {
  document.querySelectorAll<HTMLAnchorElement>("a[data-carry]").forEach((a) => {
    const extra: Hash = a.dataset.open ? { open: a.dataset.open } : {};
    a.href = (a.dataset.carry || "") + carryHash(extra);
  });
}

/* Seat blocks under "Our read": all four closed with no seat chosen, only the
   chosen seat's block, open, otherwise. (Hiding is done by CSS group-data.) */
export function applySeatBlocks(seat: string): void {
  document.querySelectorAll<HTMLDetailsElement>("details[data-seat-block]").forEach((d) => {
    d.open = !!seat && d.dataset.seatBlock === seat;
  });
}

const joinLabels = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);

/* With two or more project types ticked, lines whose cites are identical in
   more than one ticked sector are shown once under "Shared by ..."; the same
   for identical next-date lines. Everything else stays under its sector. */
export function mergeShared(selected: string[]): void {
  const root = document.getElementById("baaja-root");
  const shared = root?.querySelector<HTMLElement>("[data-shared]");
  if (!root || !shared) return;
  root.querySelectorAll<HTMLElement>("[data-cite],[data-next-cite]").forEach((e) => (e.hidden = false));
  const head = shared.querySelector<HTMLElement>("[data-shared-head]")!;
  const list = shared.querySelector<HTMLElement>("[data-shared-list]")!;
  const next = shared.querySelector<HTMLElement>("[data-shared-next]")!;
  list.replaceChildren();
  next.textContent = "";
  next.hidden = true;
  shared.hidden = true;
  if (selected.length < 2) return;
  const blocks = selected
    .map((id) => root.querySelector<HTMLElement>(`[data-read-sector="${id}"]`))
    .filter((b): b is HTMLElement => !!b);
  const collect = (attr: "cite" | "nextCite", sel: string) => {
    const m = new Map<string, { els: HTMLElement[]; labels: string[] }>();
    for (const b of blocks) {
      b.querySelectorAll<HTMLElement>(sel).forEach((el) => {
        const key = el.dataset[attr];
        if (!key) return;
        const e = m.get(key) ?? { els: [], labels: [] };
        e.els.push(el);
        e.labels.push(b.dataset.label || "");
        m.set(key, e);
      });
    }
    return Array.from(m.values()).filter((e) => new Set(e.labels).size >= 2);
  };
  const lines = collect("cite", "li[data-cite]");
  const nexts = collect("nextCite", "[data-next-cite]");
  if (!lines.length && !nexts.length) return;
  const labels: string[] = [];
  [...lines, ...nexts].forEach((e) => e.labels.forEach((l) => labels.includes(l) || labels.push(l)));
  head.textContent = `Shared by ${joinLabels(labels)}`;
  for (const e of lines) {
    const li = document.createElement("li");
    li.textContent = e.els[0].textContent;
    list.appendChild(li);
    e.els.forEach((x) => (x.hidden = true));
  }
  if (nexts.length) {
    next.textContent = nexts.map((e) => e.els[0].textContent).join(" ");
    next.hidden = false;
    nexts.forEach((e) => e.els.forEach((x) => (x.hidden = true)));
  }
  list.hidden = lines.length === 0;
  shared.hidden = false;
  blocks.forEach((b) => {
    if (!b.querySelector("li:not([hidden]), [data-next-cite]:not([hidden])")) b.hidden = true;
  });
}
