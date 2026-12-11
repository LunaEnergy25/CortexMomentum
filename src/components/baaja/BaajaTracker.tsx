"use client";

import { useEffect } from "react";
import { BOOKING_URL } from "@/lib/links";
import { initCtx, printState, quiet, setSel, track } from "@/lib/baajaTrack";

/* Reading-behaviour measurement for the BAAJA pages. One component, event
   delegation on data-track attributes, no handlers scattered in the markup.
   Renders nothing. */

const SECTIONS = ["our_read", "next_gates", "data_centers", "not_decided", "timeline", "reference", "form"];

function resolveArrival(): { seat: string; sectors: string[]; arrival: "query" | "hash" | "session" | "none" } {
  const q = new URLSearchParams(window.location.search);
  const h = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  let st: { seat?: string; sector?: string } = {};
  try {
    st = JSON.parse(window.sessionStorage.getItem("baaja_sel") || "{}");
  } catch {
    // storage blocked
  }
  const pick = (a: string | null | undefined) => (a || "").replace(/[^a-z_,]/g, "");
  const from = (src: "query" | "hash" | "session", seat?: string | null, sector?: string | null) =>
    pick(seat) || pick(sector) ? { seat: pick(seat), sectors: pick(sector).split(",").filter(Boolean), arrival: src } : null;
  return (
    from("query", q.get("seat"), q.get("sector")) ||
    from("hash", h.get("seat"), h.get("sector")) ||
    from("session", st.seat, st.sector) || { seat: "", sectors: [], arrival: "none" }
  );
}

export default function BaajaTracker({
  page,
  copyVersion,
  env,
}: {
  page: "hub" | "provisions";
  copyVersion: string;
  env: string;
}) {
  useEffect(() => {
    const t0 = performance.now();
    const a = resolveArrival();
    initCtx({ page, copyVersion, env, arrival: a.arrival });
    setSel(a.seat, a.sectors);
    const viewTimer = window.setTimeout(() => track("baaja_view"), 0);

    // ---- clicks (delegated) ----
    const gatesSeen = new Set<string>();
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (!t || !t.closest) return;
      const el = t.closest<HTMLElement>("[data-track]");
      const kind = el?.dataset.track;
      const d = el?.dataset ?? {};
      if (kind === "cal") {
        track("baaja_calendar_click", { kind: d.trackKind, feed: d.trackFeed, location: d.trackLocation ?? "next_gates", gate: d.trackGate ?? null });
        track("baaja_calendar_clicked", { kind: d.trackKind, seat: d.trackFeed }); // legacy name, kept
      } else if (kind === "alert-cta") track("baaja_alert_cta_click", { location: d.trackLocation, gate: d.trackGate ?? null });
      else if (kind === "brief-cta") track("baaja_brief_cta_click", { location: d.trackLocation });
      else if (kind === "post-submit-call") {
        track("baaja_post_submit_call_click");
        track("baaja_booking_click", { location: "post_submit" });
      } else if (kind === "source") track("baaja_outbound_source_click", { source_id: d.trackId, group: d.trackGroup });
      else if (kind === "carry") {
        const open = (el as HTMLAnchorElement).dataset.open;
        track(d.trackDir === "provisions_to_hub" ? "baaja_provisions_to_hub" : "baaja_hub_to_provisions", { provision_id: open || null });
      }
      const a2 = t.closest<HTMLAnchorElement>("a[href]");
      if (a2 && kind !== "post-submit-call" && a2.href.startsWith(BOOKING_URL)) {
        track("baaja_booking_click", { location: d.trackLocation || (a2.closest("nav") ? "nav" : "bridge") });
      }
      const gate = t.closest<HTMLElement>('[data-track="gate"]');
      if (gate && gate.dataset.trackId && !gatesSeen.has(gate.dataset.trackId)) {
        gatesSeen.add(gate.dataset.trackId);
        track("baaja_gate_opened", { gate_id: gate.dataset.trackId });
      }
    };

    // ---- details opened ----
    const onToggle = (e: Event) => {
      const d = e.target;
      if (!(d instanceof HTMLDetailsElement) || !d.open || printState.active || performance.now() < quiet.until) return;
      const kind = d.dataset.track;
      if (kind === "all-seats") track("baaja_all_seats_opened", { gate_id: d.dataset.trackId });
      else if (kind === "nd-group") track("baaja_not_decided_group_opened", { group: d.dataset.trackGroup });
      else if (kind === "labels") track("baaja_labels_note_opened");
      else if (d.dataset.sec && d.closest("#prov-list")) track("baaja_provision_opened", { id: d.id, section: d.dataset.sec });
    };

    // ---- form started ----
    let started = false;
    const onFocus = (e: FocusEvent) => {
      if (started || !(e.target as Element | null)?.closest?.("#baaja-form")) return;
      started = true;
      track("baaja_form_started");
    };

    // ---- sections seen: 50% visible (or half the viewport) for 1s ----
    let furthest = "";
    const timers = new Map<Element, number>();
    const done = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          const name = (en.target as HTMLElement).dataset.section || "";
          if (!name || done.has(name)) continue;
          const half = en.intersectionRatio >= 0.5 || en.intersectionRect.height >= (en.rootBounds?.height ?? window.innerHeight) * 0.5;
          if (en.isIntersecting && half) {
            if (!timers.has(en.target)) {
              timers.set(
                en.target,
                window.setTimeout(() => {
                  done.add(name);
                  if (SECTIONS.indexOf(name) > SECTIONS.indexOf(furthest)) furthest = name;
                  track("baaja_section_seen", { section: name, ms_since_load: Math.round(performance.now() - t0) });
                }, 1000),
              );
            }
          } else if (timers.has(en.target)) {
            window.clearTimeout(timers.get(en.target));
            timers.delete(en.target);
          }
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    document.querySelectorAll("[data-section]").forEach((s) => io.observe(s));

    // ---- read depth at page hide (visibility-aware active time) ----
    let active = 0;
    let since = document.visibilityState === "visible" ? performance.now() : 0;
    let lastFlush = 0;
    const flush = () => {
      if (since) active += performance.now() - since;
      since = 0;
      if (performance.now() - lastFlush < 300) return;
      lastFlush = performance.now();
      track("baaja_read_depth", { furthest_section: furthest || null, active_seconds: Math.round(active / 1000) }, { beacon: true });
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") flush();
      else since = performance.now();
    };

    document.addEventListener("click", onClick);
    document.addEventListener("auxclick", onClick);
    document.addEventListener("toggle", onToggle, true);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", flush);
    return () => {
      window.clearTimeout(viewTimer);
      timers.forEach((id) => window.clearTimeout(id));
      io.disconnect();
      document.removeEventListener("click", onClick);
      document.removeEventListener("auxclick", onClick);
      document.removeEventListener("toggle", onToggle, true);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", flush);
    };
  }, [page, copyVersion, env]);
  return null;
}
