"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { getSel, quiet, safeSearchTerm, setSel, track } from "@/lib/baajaTrack";
import { MOVING_LABEL } from "@/lib/baajaShared";
import { initialSelection, matchesSectors, parseHash, setHash, store, updateCarryLinks } from "@/lib/baajaSel";

/* Filters for the provision list. The list itself is server-rendered (every
   row is in the HTML); this component reads each row's data attributes
   (data-sectors, data-agencies, data-moving) and its text once on mount, then
   hides rows that do not match, so with JavaScript off the whole list shows.
   The dataset is never passed as props. Sectors combine as a union (plus rows
   that apply to every project); state is the hash `sector=solar,storage&...`. */

interface IndexRow {
  id: string;
  sectors: string[];
  agencies: string[];
  moving: string;
  search: string;
}

const field =
  "w-full bg-slate-950 border border-slate-700 rounded-sm px-3 py-2 text-slate-100 placeholder:text-slate-400 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300";
const lab = "block text-sm font-medium text-slate-300 mb-1";
const chip =
  "border rounded-sm px-3 py-1.5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300";

interface State { sectors: string[]; agency: string; moving: string; q: string }
const EMPTY: State = { sectors: [], agency: "", moving: "", q: "" };

function compute(index: IndexRow[], st: State, qRaw: string): Set<string> {
  const q = qRaw.trim().toLowerCase();
  const ok = new Set<string>();
  for (const r of index) {
    if (!matchesSectors(r.sectors, st.sectors)) continue;
    if (st.agency && !r.agencies.includes(st.agency)) continue;
    if (st.moving === "any" ? r.moving === "none" : st.moving && r.moving !== st.moving) continue;
    if (q && !r.search.includes(q)) continue;
    ok.add(r.id);
  }
  return ok;
}

export default function ProvisionFilters({
  sectors,
  agencies,
  listId,
}: {
  sectors: { id: string; label: string; count?: number }[];
  agencies: string[];
  listId: string;
}) {
  const [state, setState] = useState<State>(EMPTY);
  const [index, setIndex] = useState<IndexRow[]>([]);
  const [total, setTotal] = useState(0);
  const deferredQ = useDeferredValue(state.q);
  const searchTimer = useRef<number | undefined>(undefined);

  // Index the rendered rows once, then read the shared choice (hash, then tab storage).
  useEffect(() => {
    const list = document.getElementById(listId);
    if (!list) return;
    const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-pid]")).map((li) => ({
      id: li.dataset.pid || "",
      sectors: (li.dataset.sectors || "").split(" ").filter(Boolean),
      agencies: (li.dataset.agencies || "").split("|").filter(Boolean),
      moving: li.dataset.moving || "none",
      search: (li.textContent || "").toLowerCase(),
    }));
    const h = parseHash();
    const init = initialSelection([], sectors.map((s) => s.id));
    setIndex(rows);
    setTotal(rows.length);
    setState({ sectors: init.sectors, agency: h.agency || "", moving: h.moving || "", q: h.q || "" });
    setSel(getSel().seat, init.sectors);
    updateCarryLinks();
    const openFromHash = () => {
      const id = parseHash().open;
      if (!id) return;
      const el = document.getElementById(id);
      if (el instanceof HTMLDetailsElement) {
        quiet.until = performance.now() + 500;
        el.open = true;
        el.scrollIntoView();
      }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listId]);

  const matches = useMemo(
    () => compute(index, { sectors: state.sectors, agency: state.agency, moving: state.moving, q: "" }, deferredQ),
    [index, state.sectors, state.agency, state.moving, deferredQ],
  );

  useEffect(() => {
    const list = document.getElementById(listId);
    if (!list || index.length === 0) return;
    list.querySelectorAll<HTMLElement>("[data-pid]").forEach((li) => {
      li.hidden = !matches.has(li.dataset.pid || "");
    });
  }, [matches, listId, index.length]);

  function update(patch: Partial<State>) {
    const next = { ...state, ...patch };
    setState(next);
    const sec = next.sectors.join(",");
    setHash({ sector: sec, agency: next.agency, moving: next.moving, q: next.q });
    store(parseHash().seat || "", next.sectors);
    updateCarryLinks();
    setSel(getSel().seat, next.sectors);
    if ("q" in patch && Object.keys(patch).length === 1) {
      // Search: debounced, term only if it passes the privacy rule.
      window.clearTimeout(searchTimer.current);
      if (next.q.trim()) {
        searchTimer.current = window.setTimeout(
          () => track("baaja_provision_search", { term: safeSearchTerm(next.q), result_count: compute(index, next, next.q).size }),
          1500,
        );
      }
    } else {
      track("baaja_provision_filter", {
        sector_list: [...next.sectors].sort(),
        agency: next.agency || null,
        moving: next.moving || null,
        result_count: compute(index, next, next.q).size,
      });
    }
  }

  const filtered = state.sectors.length > 0 || state.agency || state.moving || state.q;

  return (
    <div className="js-only space-y-5 print:hidden">
      <div>
        <p className={lab} id="prov-sector-label">Sector (pick any number)</p>
        <div role="group" aria-labelledby="prov-sector-label" className="flex flex-wrap gap-2">
          {sectors.map((s) => {
            const on = state.sectors.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => update({ sectors: on ? state.sectors.filter((x) => x !== s.id) : [...state.sectors, s.id] })}
                className={`${chip} ${on ? "border-cyan-400 bg-slate-900 text-white" : "border-slate-700 text-slate-300 hover:border-slate-500"}`}
              >
                {s.label}
                {s.count ? ` (${s.count})` : ""}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-400 mt-2">Provisions that apply to every project always stay in.</p>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="prov-agency" className={lab}>Agency that acts</label>
          <select id="prov-agency" value={state.agency} onChange={(e) => update({ agency: e.target.value })} className={field}>
            <option value="">All agencies</option>
            {agencies.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="prov-moving" className={lab}>Still moving</label>
          <select id="prov-moving" value={state.moving} onChange={(e) => update({ moving: e.target.value })} className={field}>
            <option value="">All provisions</option>
            <option value="any">Any that still depend on something</option>
            {Object.entries(MOVING_LABEL).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="prov-search" className={lab}>Search the provisions</label>
          <input
            id="prov-search"
            type="search"
            value={state.q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="e.g. interconnection"
            className={field}
          />
        </div>
      </div>
      <p aria-live="polite" className="text-sm text-slate-400">
        {total > 0 && `${matches.size} of ${total} provisions.`}
        {filtered && (
          <>
            {" "}
            <button
              type="button"
              onClick={() => update(EMPTY)}
              className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
            >
              Clear filters
            </button>
          </>
        )}
      </p>
    </div>
  );
}
