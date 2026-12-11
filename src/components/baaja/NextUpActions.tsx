"use client";

import { useState } from "react";
import posthog from "posthog-js";
import { CalLink } from "@/components/baaja/Links";
import { BOOKING_URL } from "@/lib/links";
import { readUtm } from "@/lib/utm";
import { ALERT_ONLY_KEY } from "@/lib/sectors";
import { CALL_LINE } from "@/lib/baajaShared";
import { getSel, lengthBucket, track } from "@/lib/baajaTrack";

/* The two actions in the "Next up" strip. "Email me when this date moves"
   opens a one-field form in the strip (no scroll). Without script the button
   is hidden and the bottom form stays the way in. The email is sent to the
   same endpoint as the bottom form and never goes into an event. */

const btn =
  "inline-block border border-slate-600 text-slate-100 px-4 py-2 text-sm font-semibold rounded-sm hover:border-slate-300 hover:bg-slate-900 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300";
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default function NextUpActions({
  seat,
  seatLabel,
  gate,
  calHref,
}: {
  seat: string;
  seatLabel: string;
  gate: string;
  calHref: string;
}) {
  const [state, setState] = useState<"closed" | "open" | "sending" | "sent" | "error">("closed");
  const [bad, setBad] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const contact = String(f.get("contact") ?? "").trim();
    if (!EMAIL.test(contact)) {
      setBad(true);
      track("baaja_form_error", { code: "bad_email", location: "next_up" });
      return;
    }
    setBad(false);
    setState("sending");
    const props = {
      source: "baaja-alert",
      sector: seat || ALERT_ONLY_KEY,
      page: window.location.pathname,
      ...readUtm(),
    };
    try {
      const res = await fetch("/api/read-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact, hp_field: f.get("hp_field"), ...props, decision: `Gate ${gate}` }),
      });
      if (!res.ok) {
        posthog.capture("read_request_failed", { ...props, status: res.status });
        track("baaja_form_error", { code: String(res.status), location: "next_up" });
        setState("error");
        return;
      }
      posthog.capture("read_request_submitted", props);
      track("gate_alert_opt_in", { source: props.source, seat_key: props.sector, location: "next_up" });
      track("baaja_form_submitted", {
        wants_brief: false,
        wants_alert: true,
        seat_key: props.sector,
        answered: false,
        answer_len_bucket: lengthBucket(0),
        sectors_count: getSel().sectors.length,
        location: "next_up",
        gate,
      });
      setState("sent");
    } catch {
      posthog.capture("read_request_failed", { ...props, status: "network" });
      track("baaja_form_error", { code: "network", location: "next_up" });
      setState("error");
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2 md:gap-3 mt-2 md:mt-0 md:shrink-0 print:hidden [&_a]:px-2.5 [&_a]:py-1.5 [&_a]:text-xs md:[&_a]:px-4 md:[&_a]:py-2 md:[&_a]:text-sm">
        <CalLink href={calHref} kind="subscribe" seat={seat} location="next_up" gate={gate}>
          Add to calendar
        </CalLink>
        <a
          href="#baaja-form"
          data-track="alert-cta"
          data-track-location="next_up"
          data-track-gate={gate}
          aria-expanded={state !== "closed"}
          onClick={(e) => {
            e.preventDefault();
            if (state === "closed") {
              setState("open");
              track("baaja_inline_alert_opened", { gate });
            }
          }}
          className={`js-only ${btn}`}
        >
          Email me when this date moves
        </a>
      </div>
      {state !== "closed" && (
        <div className="w-full md:basis-full mt-3 pt-3 border-t border-slate-800 print:hidden">
          {state === "sent" ? (
            <div className="space-y-2">
              <p className="text-slate-200 text-sm leading-relaxed">Done. We email you when a date on this page moves for {seatLabel}.</p>
              <p className="text-slate-300 text-sm leading-relaxed">
                {CALL_LINE}{" "}
                <a href={BOOKING_URL} data-track="post-submit-call" target="_blank" rel="noopener noreferrer" className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4">
                  Book a call
                </a>
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2 sm:items-start">
                <div className="flex-1 min-w-0">
                  <label htmlFor={`inline-alert-${seat || "all"}`} className="sr-only">
                    Email address for date alerts
                  </label>
                  <input
                    id={`inline-alert-${seat || "all"}`}
                    name="contact"
                    type="email"
                    required
                    maxLength={200}
                    autoComplete="email"
                    placeholder="Your email"
                    aria-invalid={bad}
                    className="w-full bg-slate-950 border border-slate-700 rounded-sm px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-slate-400"
                  />
                </div>
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor={`hp-inline-${seat || "all"}`}>Leave this empty</label>
                  <input id={`hp-inline-${seat || "all"}`} name="hp_field" tabIndex={-1} autoComplete="new-password" />
                </div>
                <button
                  type="submit"
                  disabled={state === "sending"}
                  className="bg-white text-slate-950 px-4 py-2 text-sm font-semibold tracking-wide hover:bg-slate-200 rounded-sm disabled:opacity-60"
                >
                  {state === "sending" ? "Sending…" : "Email me"}
                </button>
              </div>
              {bad && (
                <p role="alert" className="text-sm text-slate-300">
                  Date alerts go by email. Enter an email address.
                </p>
              )}
              {state === "error" && (
                <p role="alert" className="text-sm text-slate-300">
                  We couldn&apos;t save that. Try again, or use the{" "}
                  <a href="#baaja-form" className="text-cyan-300 underline underline-offset-4">form at the bottom of the page</a>.
                </p>
              )}
              <p className="text-xs text-slate-400">
                We email you when this date moves, with the date and what changed. Nothing else.{" "}
                <a href="/privacy" className="underline underline-offset-4 hover:text-slate-200">Privacy</a>
              </p>
            </form>
          )}
        </div>
      )}
    </>
  );
}
