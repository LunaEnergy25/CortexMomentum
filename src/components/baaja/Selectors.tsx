"use client";

import { useEffect, useState } from "react";
import { setSel, track, SELECT_EVENT } from "@/lib/baajaTrack";
import { applyHubSectors, applySeatBlocks, initialSelection, parseHash, setHash, store, updateCarryLinks } from "@/lib/baajaSel";
import type { Seat, Sector } from "@/lib/baajaShared";

/* Seat (one) and sectors (any number). The seat is written to a data attribute
   on #baaja-root and server-rendered seat blocks hide themselves with Tailwind
   group-data variants. Sector blocks carry data-sectors attributes and are
   toggled here (applyHubSectors): a union over the selected sectors plus
   general rows. ?seat= and ?sector=solar,storage are read once on arrival; later
   changes go to the hash only, and into sessionStorage, so the provisions page
   keeps the choice. */

const legend = "text-sm font-semibold text-white";
const seg =
  "flex items-center border border-slate-700 rounded-sm px-2 md:px-3 py-1.5 text-xs md:text-sm text-slate-200 cursor-pointer hover:border-slate-500 has-[:checked]:border-cyan-400 has-[:checked]:bg-slate-800 has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cyan-300";
const option =
  "flex items-center gap-2 border border-slate-700 rounded-sm px-3 py-1.5 text-sm text-slate-200 cursor-pointer hover:border-slate-500 has-[:checked]:border-cyan-400 has-[:checked]:bg-slate-900 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cyan-300";

function publish(seat: string, sectors: string[]) {
  const root = document.getElementById("baaja-root");
  if (root) {
    if (seat) root.dataset.seat = seat;
    else delete root.dataset.seat;
  }
  setSel(seat, sectors);
  applyHubSectors(sectors);
  applySeatBlocks(seat);
  store(seat, sectors);
  setHash({ seat, sector: sectors.join(",") });
  updateCarryLinks();
  window.dispatchEvent(new CustomEvent(SELECT_EVENT, { detail: { seat, sector: sectors } }));
}

export default function Selectors({ seats, sectors }: { seats: Seat[]; sectors: Sector[] }) {
  const [seat, setSeat] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const specific = sectors.filter((s) => s.id !== "all");

  useEffect(() => {
    const init = initialSelection(seats.map((s) => s.id), specific.map((s) => s.id));
    if (init.seat || init.sectors.length) {
      // One-time read of a shared link or the earlier choice in this tab.
      setSeat(init.seat);
      setPicked(init.sectors);
      const root = document.getElementById("baaja-root");
      if (root && init.seat) root.dataset.seat = init.seat;
      applyHubSectors(init.sectors);
      applySeatBlocks(init.seat);
      window.dispatchEvent(new CustomEvent(SELECT_EVENT, { detail: { seat: init.seat, sector: init.sectors } }));
    } else {
      applyHubSectors([]);
    }
    updateCarryLinks();
    const g = parseHash().gate;
    if (g && window.location.hash.includes("=")) {
      // Bare #G003 scrolls natively; seat=...&gate=... needs help.
      window.requestAnimationFrame(() => document.getElementById(g)?.scrollIntoView());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const seatLabel = seats.find((s) => s.id === seat)?.label ?? "all seats";
  const sectorName = picked.length
    ? specific.filter((s) => picked.includes(s.id)).map((s) => s.label).join(" + ")
    : "Every project";

  const chips = (
    <div className="flex flex-wrap gap-2">
      {specific.map((s) => (
        <label key={s.id} className={option}>
          <input
            type="checkbox"
            name="baaja-sector"
            value={s.id}
            checked={picked.includes(s.id)}
            onChange={(e) => {
              const next = e.target.checked ? [...picked, s.id] : picked.filter((x) => x !== s.id);
              setPicked(next);
              publish(seat, next);
              track("baaja_sector_toggled", { sector: s.id, on: e.target.checked, count: next.length });
              if (e.target.checked) track("baaja_sector_selected", { sector: s.id, selected: next.join(",") });
            }}
            className="accent-cyan-400"
          />
          {s.label}
        </label>
      ))}
    </div>
  );
  const pickedNames = picked.length ? specific.filter((s) => picked.includes(s.id)).map((s) => s.label).join(", ") : "every project";

  return (
    <div className="space-y-2 md:space-y-3">
      <div role="radiogroup" aria-labelledby="baaja-seat-legend" className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span id="baaja-seat-legend" className={legend}>I am a</span>
        <div className="flex flex-wrap gap-1.5 md:gap-2">
          {[{ id: "", label: "All seats" }, ...seats].map((s) => (
            <label key={s.id || "all"} className={seg}>
              <input
                type="radio"
                name="baaja-seat"
                value={s.id}
                checked={seat === s.id}
                onChange={() => {
                  setSeat(s.id);
                  publish(s.id, picked);
                  if (s.id) track("baaja_seat_selected", { seat: s.id });
                }}
                className="sr-only"
              />
              {s.label}
            </label>
          ))}
        </div>
      </div>
      <details className="sm:hidden border border-slate-800 rounded-sm" data-project-types>
        <summary className="cursor-pointer p-3 text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
          Project types: {pickedNames}
        </summary>
        <div className="px-3 pb-3">
          <p className="text-xs text-slate-400 mb-2">Pick any number. Provisions that apply to every project always stay in.</p>
          {chips}
        </div>
      </details>
      <div className="hidden sm:block" role="group" aria-labelledby="baaja-sector-legend">
        <p className="mb-2">
          <span id="baaja-sector-legend" className={legend}>Working in</span>{" "}
          <span className="text-xs text-slate-400">Pick any number. Provisions that apply to every project always stay in.</span>
        </p>
        {chips}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p aria-live="polite" className="text-sm text-slate-400">
          Showing: {seatLabel}; {sectorName}.
        </p>
        {(seat || picked.length > 0) && (
          <button
            type="button"
            onClick={() => {
              setSeat("");
              setPicked([]);
              publish("", []);
              track("baaja_selection_cleared");
            }}
            className="text-sm text-cyan-300 hover:text-cyan-200 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
