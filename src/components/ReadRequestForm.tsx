"use client";

import { useState, type ReactNode } from "react";
import posthog from "posthog-js";
import { BookLink, useAttributionQuery } from "@/components/CtaLinks";
import { sectorReadHref } from "@/lib/links";
import { readUtm } from "@/lib/utm";
import { READ_FROM_SOURCES, SECTORS, SECTOR_READS } from "@/lib/sectors";

/* On-site request for a one-page sector read. Three fields. The read (a
   static PDF per sector, public/reads) opens as soon as the form is sent,
   and still opens if the request fails to save. Attribution tags (src, utm_*)
   travel in the page URL and go along as hidden fields (lib/utm). */

const ALLOWED_FROM = new Set<string>(READ_FROM_SOURCES);

const inputBase =
  "w-full bg-slate-950 border border-slate-700 rounded-sm px-4 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-slate-400";
const labelBase = "block text-sm font-medium text-slate-300";

export interface FormOption { value: string; label: string }
/* Every string is optional: unset ones keep the wording the sector-read form
   has always used. Used by the BAAJA page (SEAT_BRIEFS in lib/sectors). */
export interface FormCopy {
  selectLabel?: string;
  decisionLabel?: string;
  decisionPlaceholder?: string;
  contactLabel?: string;
  alertLabel?: string;
  alertNote?: string; // one line under the alert box
  alertNote2?: string; // a second line under it
  alertNeedsEmail?: string; // message when the alert is ticked and the contact is not an email
  briefNote?: string; // one line under the brief box
  note?: string;
  submit?: string;
  sentAlertLead?: string; // shown when only the alert was requested
  briefLabel?: string;
  sentLead?: string; // "{label}" is replaced with the chosen option label
  openLabel?: string;
  /** null hides the call paragraph shown after sending; a function gets the gate answer. */
  sentBridge?: ReactNode | null | ((answer: string) => ReactNode);
}

const DEFAULT_OPTIONS: FormOption[] = SECTORS.map((s) => ({ value: s, label: s }));

export default function ReadRequestForm({
  source,
  sector,
  options = DEFAULT_OPTIONS,
  reads = SECTOR_READS,
  copy = {},
  showAlertOptIn = false,
  showGateQuestion = false,
  keepSource = false,
  alertSignal = 0,
  alertOnlyOptions = [],
  extraNote = "",
  fullWidthSubmit = false,
  compact = false,
  onSectorChange,
  onEvent,
}: {
  source: string;
  sector?: string;
  options?: FormOption[];
  reads?: Record<string, string>;
  copy?: FormCopy;
  showAlertOptIn?: boolean;
  showGateQuestion?: boolean;
  /** Ignore a ?from= override and always send `source`. */
  keepSource?: boolean;
  /** Increment to tick the alert box from outside the form. */
  alertSignal?: number;
  /** Option values with no brief: the brief box is hidden and alerts are forced. */
  alertOnlyOptions?: string[];
  /** Sent in front of the gate answer (the decision field) for alert-only options. */
  extraNote?: string;
  /** Submit button spans the width on phones. */
  fullWidthSubmit?: boolean;
  /** Tighter vertical spacing so the submit button stays above desktop/mobile folds. */
  compact?: boolean;
  /** Optional callback when the user switches sectors, used by live preview cards. */
  onSectorChange?: (sector: string) => void;
  /** Optional hook for page-level measurement; receives no typed text. */
  onEvent?: (name: "submitted" | "error" | "alert_opt_in", data: Record<string, unknown>) => void;
}) {
  const attribution = [...new URLSearchParams(useAttributionQuery())];
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const valid = (v?: string) => !!v && options.some((o) => o.value === v);
  const [chosen, setChosen] = useState(valid(sector) ? (sector as string) : "");
  const [prevSector, setPrevSector] = useState(sector);
  // Alert mode (BAAJA page): the brief and the alert are each optional; default both on.
  const [alertOn, setAlertOn] = useState(showAlertOptIn);
  const [briefOn, setBriefOn] = useState(true);
  const [needOne, setNeedOne] = useState(false);
  const [needEmail, setNeedEmail] = useState(false);
  const [answer, setAnswer] = useState("");
  const [prevSignal, setPrevSignal] = useState(alertSignal);
  if (sector !== prevSector) {
    setPrevSector(sector);
    if (valid(sector)) setChosen(sector as string);
  }
  if (alertSignal !== prevSignal) {
    setPrevSignal(alertSignal);
    setAlertOn(true);
    setBriefOn(false);
    setNeedOne(false);
  }
  const alertOnly = showAlertOptIn && alertOnlyOptions.includes(chosen);
  const briefShown = !showAlertOptIn || (briefOn && !alertOnly);
  const chosenLabel = options.find((o) => o.value === chosen)?.label ?? chosen;
  const input = `${inputBase} ${compact ? "py-2.5 text-sm sm:text-base" : "py-3"}`;
  const label = `${labelBase} ${compact ? "mb-1.5" : "mb-2"}`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const fromParam = !keepSource ? new URLSearchParams(window.location.search).get("from") : null;
    const from = fromParam && ALLOWED_FROM.has(fromParam) ? fromParam : source;
    const alertTicked = showAlertOptIn && (alertOnly || form.get("alert") === "on");
    const briefTicked = !showAlertOptIn || (!alertOnly && form.get("brief") === "on");
    if (!alertTicked && !briefTicked) {
      onEvent?.("error", { code: "needs_one" });
      setNeedOne(true);
      return;
    }
    setNeedOne(false);
    if (alertTicked && copy.alertNeedsEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(form.get("contact") ?? "").trim())) {
      onEvent?.("error", { code: "needs_email" });
      setNeedEmail(true);
      return;
    }
    setNeedEmail(false);
    const gate = String(form.get("decision") ?? "").trim();
    setAnswer(gate);
    const decision = showAlertOptIn
      ? (alertOnly && extraNote ? [extraNote, gate].filter(Boolean).join(" | ") : gate)
      : form.get("decision");
    const props = {
      source: !showAlertOptIn ? from : alertTicked && briefTicked ? `${from}-brief-alert` : alertTicked ? `${from}-alert` : from,
      sector: form.get("sector"),
      page: window.location.pathname,
      ...Object.fromEntries(attribution.map(([k]) => [k, form.get(k)])),
    };
    setState("sending");
    try {
      const res = await fetch("/api/read-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: form.get("contact"),
          hp_field: form.get("hp_field"),
          ...props,
          decision,
          from,
        }),
      });
      if (!res.ok) {
        posthog.capture("read_request_failed", { ...props, status: res.status });
        onEvent?.("error", { code: String(res.status) });
        setState("error");
        return;
      }
      posthog.capture("read_request_submitted", props);
      if (alertTicked) {
        if (onEvent) onEvent("alert_opt_in", props);
        else posthog.capture("gate_alert_opt_in", props);
      }
      onEvent?.("submitted", {
        wants_brief: briefTicked,
        wants_alert: alertTicked,
        seat_key: String(form.get("sector") ?? ""),
        answered: gate.length > 0,
        answer_len: gate.length,
      });
      setState("sent");
    } catch {
      posthog.capture("read_request_failed", { ...props, status: "network" });
      onEvent?.("error", { code: "network" });
      setState("error");
    }
  }

  const readHref = reads[chosen] || reads["Deep-tech or other"] || Object.values(reads)[0];
  const readLink = (
    <a
      href={readHref}
      target="_blank"
      rel="noopener"
      onClick={() => posthog.capture("read_pdf_opened", { sector: chosen, page: window.location.pathname, ...readUtm() })}
      className="inline-flex items-center justify-center min-h-[48px] bg-white text-slate-950 px-6 py-3 font-semibold tracking-wide hover:bg-slate-200 transition-all duration-300 rounded-sm"
    >
      {copy.openLabel ?? "Open your one-page read (PDF)"}
    </a>
  );

  if (state === "sent") {
    const bridge = typeof copy.sentBridge === "function" ? copy.sentBridge(answer) : copy.sentBridge;
    return (
      <div className="space-y-4 text-left">
        <p className="text-slate-200 leading-relaxed">
          {!briefShown && copy.sentAlertLead
            ? copy.sentAlertLead.replace("{label}", chosenLabel)
            : copy.sentLead
              ? copy.sentLead.replace("{label}", chosenLabel)
              : `Here's your read on ${chosenLabel || "your sector"}, as of the date on the page.`}
        </p>
        {briefShown && readLink}
        {bridge === null ? null : bridge ?? (
          /* Same bridge as the PDFs; keep the two in sync. */
          <p className="text-slate-300 leading-relaxed">
            <strong className="text-white">If this bears on a decision you&apos;re making.</strong> A 30-minute call is for one
            thing: you bring the decision and its date, and we&apos;ll tell you what this read changes about it, and what it
            can&apos;t tell you. If the honest answer is that you don&apos;t need us, we&apos;ll say so.{" "}
            <BookLink from="read-post-submit" className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4">Book a call</BookLink>.
          </p>
        )}
      </div>
    );
  }

  const selectField = (
    <div>
      <label htmlFor={`sector-${source}`} className={label}>{copy.selectLabel ?? "Your sector"}</label>
      <select
        id={`sector-${source}`}
        name="sector"
        required
        value={chosen}
        onChange={(e) => {
          setChosen(e.target.value);
          onSectorChange?.(e.target.value);
        }}
        className={input}
      >
        <option value="" disabled>Choose one</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
  const decisionField = (
    <div>
      <label htmlFor={`decision-${source}`} className={label}>
        {copy.decisionLabel ?? (showGateQuestion ? "Which gate would change your plan?" : "What decision would it feed, and roughly when?")}{" "}
        <span className={`${showAlertOptIn ? "text-slate-400" : "text-slate-500"} font-normal`}>(optional)</span>
      </label>
      <input
        id={`decision-${source}`}
        name="decision"
        maxLength={500}
        placeholder={copy.decisionPlaceholder ?? (showGateQuestion ? "e.g. the FERC proposal, March 2027" : "e.g. offtake contract, Q2")}
        className={input}
      />
    </div>
  );
  const contactField = (
    <div>
      <label htmlFor={`contact-${source}`} className={label}>{copy.contactLabel ?? "Your work email or LinkedIn URL"}</label>
      <input
        id={`contact-${source}`}
        name="contact"
        required
        minLength={3}
        maxLength={200}
        placeholder="Work email, or LinkedIn profile URL"
        className={input}
        aria-invalid={needEmail}
      />
      {needEmail && copy.alertNeedsEmail && (
        <p role="alert" className="text-sm text-slate-300 mt-2">{copy.alertNeedsEmail}</p>
      )}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className={`${compact ? "space-y-4" : "space-y-5"} text-left`}>
      {showAlertOptIn ? (
        <>
          {contactField}
          {decisionField}
          {selectField}
        </>
      ) : (
        <>
          {selectField}
          {contactField}
          {decisionField}
        </>
      )}
      {showAlertOptIn && (
        <fieldset className="space-y-3 min-w-0">
          <legend className="sr-only">What to send</legend>
          {!alertOnly && (
            <div>
              <label className="flex items-start gap-3 text-sm text-slate-300">
                <input
                  type="checkbox"
                  name="brief"
                  id={`brief-${source}`}
                  checked={briefOn}
                  onChange={(e) => setBriefOn(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-cyan-400"
                />
                <span>{copy.briefLabel ?? "Open the seat brief (PDF)"}</span>
              </label>
              {copy.briefNote && <p className="text-xs text-slate-400 ml-7 mt-1">{copy.briefNote}</p>}
            </div>
          )}
          <div>
            <label className="flex items-start gap-3 text-sm text-slate-300">
              <input
                type="checkbox"
                name="alert"
                id={`alert-${source}`}
                checked={alertOnly ? true : alertOn}
                disabled={alertOnly}
                onChange={(e) => setAlertOn(e.target.checked)}
                className="mt-1 h-4 w-4 accent-cyan-400"
              />
              <span>{copy.alertLabel ?? "Email me when a date moves for my seat"}</span>
            </label>
            {copy.alertNote && <p className="text-xs text-slate-400 ml-7 mt-1">{copy.alertNote}</p>}
            {copy.alertNote2 && <p className="text-xs text-slate-400 ml-7 mt-1">{copy.alertNote2}</p>}
          </div>
          {needOne && (
            <p role="alert" className="text-sm text-slate-300">Tick at least one of the two.</p>
          )}
        </fieldset>
      )}
      {attribution.map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true" inert>
        <label htmlFor={`hp-${source}`}>Leave this empty</label>
        <input id={`hp-${source}`} name="hp_field" tabIndex={-1} autoComplete="new-password" />
      </div>
      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
        {copy.note ?? "Your PDF link appears here when you send the form. Nothing is emailed automatically. We may follow up personally, and will stop if you ask."}{" "}
        <a href="/privacy" className="underline underline-offset-4 hover:text-slate-200">Privacy</a>
      </p>
      <button
        type="submit"
        disabled={state === "sending"}
        className={`${fullWidthSubmit ? "flex w-full sm:inline-flex sm:w-auto" : "inline-flex"} items-center justify-center min-h-[48px] bg-white text-slate-950 px-6 py-3 font-semibold tracking-wide hover:bg-slate-200 transition-all duration-300 rounded-sm disabled:opacity-60 cursor-pointer`}
      >
        {state === "sending" ? "Sending…" : copy.submit ?? "Get the 1-page read (PDF)"}
      </button>
      {state === "error" && (
        <div className="space-y-3">
          <p className="text-sm text-slate-300">
            We couldn&apos;t save that (check the email or LinkedIn URL, or{" "}
            <a href={sectorReadHref(source, chosenLabel || sector)} className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4">
              write to us
            </a>
            ). {briefShown ? "The read is yours either way:" : ""}
          </p>
          {chosen && briefShown && readLink}
        </div>
      )}
    </form>
  );
}
