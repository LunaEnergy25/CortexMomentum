"use client";

import { useEffect, useState } from "react";
import ReadRequestForm from "@/components/ReadRequestForm";
import { ALERT_ONLY_KEY, SEAT_BRIEFS } from "@/lib/sectors";
import { BOOKING_URL } from "@/lib/links";
import { CALL_LINE } from "@/lib/baajaShared";
import { ALERT_EVENT, SELECT_EVENT, getSel, lengthBucket, track } from "@/lib/baajaTrack";

/* The request form on the BAAJA page: seat brief, optional date-moves alert,
   one optional question. Follows the seat chosen in the selectors. */

const OPTIONS = [
  ...SEAT_BRIEFS.map((s) => ({ value: s.key, label: s.label })),
  { value: ALERT_ONLY_KEY, label: "No seat, date alerts only" },
];
const READS: Record<string, string> = Object.fromEntries(SEAT_BRIEFS.map((s) => [s.key, s.pdf]));

export default function BaajaForm() {
  const [seat, setSeat] = useState<string | undefined>(undefined);
  const [signal, setSignal] = useState(0);
  const [projects, setProjects] = useState<string[]>([]);

  useEffect(() => {
    const initial = document.getElementById("baaja-root")?.dataset.seat;
    // Picks up a seat chosen before this component mounted.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (initial) setSeat(initial);
    const onSelect = (e: Event) => {
      const d = (e as CustomEvent<{ seat: string; sector?: string[] }>).detail;
      setSeat(d.seat || undefined);
      setProjects(d.sector ?? []);
    };
    const onAlert = () => setSignal((n) => n + 1);
    window.addEventListener(SELECT_EVENT, onSelect);
    window.addEventListener(ALERT_EVENT, onAlert);
    return () => {
      window.removeEventListener(SELECT_EVENT, onSelect);
      window.removeEventListener(ALERT_EVENT, onAlert);
    };
  }, []);

  return (
    <ReadRequestForm
      source="baaja"
      sector={seat}
      options={OPTIONS}
      reads={READS}
      showAlertOptIn
      showGateQuestion
      keepSource
      fullWidthSubmit
      alertSignal={signal}
      alertOnlyOptions={[ALERT_ONLY_KEY]}
      onEvent={(name, data) => {
        if (name === "alert_opt_in") track("gate_alert_opt_in", { source: data.source, seat_key: data.sector });
        else if (name === "error") track("baaja_form_error", { code: data.code });
        else
          track("baaja_form_submitted", {
            wants_brief: data.wants_brief,
            wants_alert: data.wants_alert,
            seat_key: data.seat_key,
            answered: data.answered,
            answer_len_bucket: lengthBucket(Number(data.answer_len) || 0),
            sectors_count: getSel().sectors.length,
          });
      }}
      extraNote={projects.length ? `Project types: ${projects.join(", ")}` : ""}
      copy={{
        selectLabel: "Your seat",
        contactLabel: "Where can we send it?",
        note: "If you tick the brief, it opens right away. If you tick the alert, we email you when a date on this page moves. Nothing else unless you write to us.",
        submit: "Get the seat brief",
        openLabel: "Open your seat brief (PDF)",
        sentLead: "Here's the brief for {label}, as of the date on the page.",
        sentAlertLead: "Done. We email you when a date on this page moves for {label}.",
        briefLabel: "Open the seat brief (PDF)",
        alertNote: "The email carries the date, what moved, and which seat's read it changes.",
        alertNote2: "The PDF is fixed at its date. This page and these alerts follow the dates as they move.",
        alertNeedsEmail: "Date alerts go by email. Enter an email address, or untick alerts.",
        briefNote: "The brief is the PDF version of this seat's read, as of its date.",
        sentBridge: (answer: string) => (
          <p className="text-slate-300 leading-relaxed">
            {answer
              ? `You named: ${answer}. A 20 minute call can cover what the buyers on the other side of that gate would say, and what it would change.`
              : CALL_LINE}{" "}
            <a href={BOOKING_URL} data-track="post-submit-call" target="_blank" rel="noopener noreferrer" className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4">
              Book a call
            </a>
          </p>
        ),
      }}
    />
  );
}
