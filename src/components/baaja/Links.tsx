"use client";

import { ALERT_EVENT } from "@/lib/baajaTrack";

const btn =
  "inline-block border border-slate-600 text-slate-100 px-4 py-2 text-sm font-semibold rounded-sm hover:border-slate-300 hover:bg-slate-900 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300";

export function CalLink({
  href,
  kind,
  seat,
  location,
  gate,
  children,
}: {
  href: string;
  kind: "subscribe" | "download";
  seat: string;
  location?: string;
  gate?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      {...(kind === "download" ? { download: "" } : {})}
      data-track="cal"
      data-track-kind={kind}
      data-track-feed={seat || "all"}
      {...(location ? { "data-track-location": location } : {})}
      {...(gate ? { "data-track-gate": gate } : {})}
      className={btn}
    >
      {children}
    </a>
  );
}

/* Scrolls to the form (plain anchor, works without JS) and ticks the alert box. */
export function AlertLink({ children, location = "next_gates", gate }: { children: React.ReactNode; location?: string; gate?: string }) {
  return (
    <a href="#baaja-form" data-track="alert-cta" data-track-location={location} {...(gate ? { "data-track-gate": gate } : {})} onClick={() => window.dispatchEvent(new Event(ALERT_EVENT))} className={`js-only ${btn}`}>
      {children}
    </a>
  );
}

/* Two small outlined buttons under the seat's read: both go to the form. */
export function ReadFormLinks() {
  return (
    <div className="js-only flex flex-wrap gap-3 mt-4 print:hidden group-data-[seat]/baaja:[order:-1]">
      <a href="#baaja-form" data-track="brief-cta" data-track-location="our_read" className={btn}>
        Get this seat&apos;s brief (PDF)
      </a>
      <a href="#baaja-form" data-track="alert-cta" data-track-location="our_read" onClick={() => window.dispatchEvent(new Event(ALERT_EVENT))} className={btn}>
        Email me when a date moves
      </a>
    </div>
  );
}

/* The same two quiet actions, for the reference page: they lead to the form on the hub. */
export function HubFormLinks({ href }: { href: string }) {
  return (
    <div className="flex flex-wrap gap-3 mt-8 print:hidden">
      <a href={`${href}#baaja-form`} data-track="brief-cta" data-track-location="provisions" className={btn}>
        Get this seat&apos;s brief (PDF)
      </a>
      <a href={`${href}#baaja-form`} data-track="alert-cta" data-track-location="provisions" className={btn}>
        Email me when a date moves
      </a>
    </div>
  );
}
