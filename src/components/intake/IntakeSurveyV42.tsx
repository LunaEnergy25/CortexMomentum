"use client";

import { useEffect, useRef, useState } from "react";
import {
  Q28_CADENCE, Q28_NEVER, Q28_SOURCES, Q4_NUMBERS, Q4_PILLS, Q6_NUMBERS, QUESTIONS, SECTIONS, type Question,
} from "@/content/intake/v42";
import { emptyField, fromAnswers, isAutoSkipped, isPreConnected, toAnswers, type Field, type Fields } from "@/lib/intakeForm";
import { missingRequired, preseedBullets, type Answers } from "@/lib/intakeSchema";

const box =
  "w-full bg-slate-950 border border-slate-700 rounded-sm px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-slate-400";
const small = "text-sm text-cyan-300 hover:text-cyan-200 underline underline-offset-4 cursor-pointer";
const group = "text-sm font-medium text-slate-300 mb-2";

type SetField = (p: Partial<Field>) => void;

function Choices({ name, type, options, value, onChange }: {
  name: string;
  type: "radio" | "checkbox";
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  return (
    <div className="space-y-2">
      {options.map((o) => (
        <label key={o} className="flex items-start gap-3 text-slate-200 leading-relaxed cursor-pointer">
          <input
            type={type}
            name={name}
            checked={value.includes(o)}
            onChange={(e) => onChange(type === "radio" ? [o] : e.target.checked ? [...value, o] : value.filter((x) => x !== o))}
            className="mt-1.5 h-4 w-4 shrink-0 accent-cyan-400"
          />
          <span>{o}</span>
        </label>
      ))}
    </div>
  );
}

function Numbers({ id, rows, f, set }: { id: string; rows: { key: string; label: string }[]; f: Field; set: SetField }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4 items-end">
      {rows.map((r) => (
        <label key={r.key} className="block text-sm text-slate-300">
          <span className="block mb-2">{r.label}</span>
          <input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            name={`${id}-${r.key}`}
            className={box}
            value={f.parts[r.key] ?? ""}
            onChange={(e) => set({ parts: { ...f.parts, [r.key]: e.target.value } })}
          />
        </label>
      ))}
    </div>
  );
}

function Inputs({ q, f, set }: { q: Question; f: Field; set: SetField }) {
  const part = (key: string) => (v: string[]) => set({ parts: { ...f.parts, [key]: v[0] } });
  const list = (key: string) => (v: string[]) => set({ lists: { ...f.lists, [key]: v } });
  const text = (area: boolean) => {
    const p = {
      name: q.id,
      "aria-label": q.textLabel ?? q.title,
      className: box,
      placeholder: q.placeholder,
      value: f.text,
      maxLength: 9000,
      onChange: (e: { target: { value: string } }) => set({ text: e.target.value }),
    };
    return area ? <textarea rows={4} {...p} /> : <input type="text" {...p} />;
  };
  switch (q.kind) {
    case "check":
      return <Choices name={q.id} type="checkbox" options={q.options ?? []} value={f.picks} onChange={(picks) => set({ picks })} />;
    case "mc":
      return <Choices name={q.id} type="radio" options={q.options ?? []} value={[f.choice]} onChange={([choice]) => set({ choice })} />;
    case "check_para":
    case "mc_short":
      return (
        <div className="space-y-4">
          {q.kind === "check_para" ? (
            <Choices name={`${q.id}-picks`} type="checkbox" options={q.options ?? []} value={f.picks} onChange={(picks) => set({ picks })} />
          ) : (
            <Choices name={`${q.id}-choice`} type="radio" options={q.options ?? []} value={[f.choice]} onChange={([choice]) => set({ choice })} />
          )}
          <div>
            <p className={group}>{q.textLabel}</p>
            {text(q.kind === "check_para")}
          </div>
        </div>
      );
    case "q4":
      return (
        <div className="space-y-5">
          <Choices name="Q4-pill" type="radio" options={Q4_PILLS} value={[f.parts.status_pill ?? ""]} onChange={part("status_pill")} />
          <Numbers id="Q4" rows={Q4_NUMBERS} f={f} set={set} />
        </div>
      );
    case "q6":
      return <Numbers id="Q6" rows={Q6_NUMBERS} f={f} set={set} />;
    case "q28":
      return (
        <div className="space-y-5">
          <div>
            <p className={group}>Source and mode</p>
            <Choices name="Q28-source" type="radio" options={Q28_SOURCES} value={[f.parts.source_mode ?? ""]} onChange={part("source_mode")} />
          </div>
          <div>
            <p className={group}>Reporting cadence</p>
            <Choices name="Q28-cadence" type="checkbox" options={Q28_CADENCE} value={f.lists.cadence ?? []} onChange={list("cadence")} />
          </div>
          <label className="block">
            <span className={`block ${group}`}>Owner</span>
            <input
              type="text"
              name="Q28-owner"
              className={box}
              placeholder="Who sends or runs the summary"
              maxLength={300}
              value={f.parts.owner ?? ""}
              onChange={(e) => set({ parts: { ...f.parts, owner: e.target.value } })}
            />
          </label>
          <div>
            <p className={group}>Never store or display</p>
            <Choices name="Q28-never" type="checkbox" options={Q28_NEVER} value={f.lists.never_store ?? []} onChange={list("never_store")} />
          </div>
        </div>
      );
    default:
      return text(q.kind === "para");
  }
}

function Card({ q, f, bullets, preConnected, flagged, set }: {
  q: Question;
  f: Field;
  bullets: string[];
  preConnected: boolean;
  flagged: boolean;
  set: SetField;
}) {
  const toggle = (mode: Field["mode"]) => set({ mode: f.mode === mode ? "answer" : mode });
  return (
    <fieldset id={q.id} className={`min-w-0 scroll-mt-28 border rounded-sm bg-slate-900/50 p-5 sm:p-6 ${flagged ? "border-amber-300/70" : "border-slate-800"}`}>
      <legend className="sr-only">{q.title}</legend>
      <p className="text-lg text-white font-semibold leading-snug" aria-hidden="true">
        <span className="text-cyan-400 mr-2">{q.id}</span>
        {q.title}
        {q.required && <span className="text-sm font-normal text-slate-400"> (required)</span>}
      </p>
      {bullets.length > 0 && (
        <div className="mt-3 border-l-2 border-cyan-500/50 pl-4">
          <p className="text-sm text-slate-400 mb-1">What we see from the outside</p>
          <ul className="list-disc pl-5 space-y-1 text-slate-200">
            {bullets.map((b) => <li key={b}>{b}</li>)}
          </ul>
        </div>
      )}
      {q.help && <p className="text-slate-400 mt-2 leading-relaxed">{q.help}</p>}
      {flagged && <p role="alert" className="text-sm text-amber-300 mt-2">This one is needed before you submit.</p>}

      {f.mode === "answer" ? (
        <div className="mt-4"><Inputs q={q} f={f} set={set} /></div>
      ) : (
        <p className="mt-4 text-slate-300">
          {f.mode === "skipped" ? "Skipped." : "We'll use a sensible default and confirm it with you."}
        </p>
      )}

      {q.id === "Q1" && preConnected && (
        <label className="block mt-4">
          <span className={`block ${group}`}>Where each source lives (names or paths only, never keys)</span>
          <textarea rows={3} name="Q1-note" className={box} maxLength={9000} value={f.note} onChange={(e) => set({ note: e.target.value })} />
        </label>
      )}
      {q.note && (
        <details className="mt-4">
          <summary className={small}>Context / Nuance Note{f.note ? " (added)" : ""}</summary>
          <textarea
            rows={3}
            name={`${q.id}-note`}
            aria-label={`Context or nuance note for ${q.id}`}
            className={`${box} mt-3`}
            maxLength={9000}
            value={f.note}
            onChange={(e) => set({ note: e.target.value })}
          />
        </details>
      )}
      {!q.required && (
        <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4">
          {f.mode === "answer" ? (
            <>
              <button type="button" className={small} onClick={() => toggle("use_default")}>Not sure, use a default</button>
              <button type="button" className={small} onClick={() => toggle("skipped")}>{q.skipLabel ?? "Skip"}</button>
            </>
          ) : (
            <button type="button" className={small} onClick={() => set({ mode: "answer" })}>Answer it instead</button>
          )}
        </div>
      )}
    </fieldset>
  );
}

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error" | "closed";
const SAVE_TEXT: Record<SaveState, string> = {
  idle: "Your answers save as you go.",
  dirty: "Saving soon…",
  saving: "Saving…",
  saved: "Saved. You can come back with the same link.",
  error: "We couldn't save that. Check your connection and try again.",
  closed: "This intake was already submitted, or the link has expired. Reply to the email it came in and we'll sort it out.",
};

export default function IntakeSurveyV42({ token, preseed, saved }: {
  token: string;
  preseed: Record<string, unknown>;
  saved: Answers;
}) {
  const [fields, setFields] = useState<Fields>(() => fromAnswers(saved));
  const [save, setSave] = useState<SaveState>("idle");
  const [checked, setChecked] = useState(false); // a submit was tried
  const [done, setDone] = useState(false);
  const queue = useRef<Promise<unknown>>(Promise.resolve()); // one request at a time, in order
  const edits = useRef(0);

  function set(id: string, p: Partial<Field>) {
    edits.current += 1;
    setSave((s) => (s === "closed" ? s : "dirty"));
    setFields((all) => ({ ...all, [id]: { ...(all[id] ?? emptyField()), ...p } }));
  }

  function post(answers: Answers, complete: boolean): Promise<boolean> {
    const at = edits.current;
    const run = queue.current.then(async () => {
      setSave("saving");
      try {
        const res = await fetch(`/api/intake/${token}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers_by_id: answers, complete }),
        });
        if (res.ok) setSave(edits.current === at ? "saved" : "dirty");
        else setSave(res.status === 409 || res.status === 404 ? "closed" : "error");
        return res.ok;
      } catch {
        setSave("error");
        return false;
      }
    });
    queue.current = run;
    return run;
  }

  // Autosave shortly after the last change.
  useEffect(() => {
    if (save !== "dirty" || done) return;
    const t = window.setTimeout(() => void post(toAnswers(fields), false), 1500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields, save, done]);

  // Warn before leaving with unsaved answers.
  useEffect(() => {
    if (done || !["dirty", "saving", "error"].includes(save)) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [save, done]);

  const answers = toAnswers(fields);
  const missing = checked ? missingRequired(answers) : [];

  async function submit() {
    setChecked(true);
    const need = missingRequired(answers);
    if (need.length) {
      document.getElementById(need[0])?.scrollIntoView({ block: "start" });
      return;
    }
    if (await post(answers, true)) {
      setDone(true);
      window.scrollTo(0, 0);
    }
  }

  if (done) {
    return (
      <p role="status" className="text-lg text-slate-300 leading-relaxed">
        Your answers are in, thank you. If something needs changing, reply to the email this link came in.
      </p>
    );
  }

  const addressed = Object.values(answers).filter((a) => a.status !== "blank").length;
  const preConnected = isPreConnected(fields);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <p className="text-lg text-slate-300 leading-relaxed mb-4">
        About 15 minutes, or 5 if your docs are already in a shared folder. Type rough notes or use talk-to-text. Rough and specific beats polished.
      </p>
      <div className="sticky top-0 z-10 -mx-4 sm:mx-0 px-4 py-3 mb-10 bg-slate-950/95 border-b border-slate-800 text-sm text-slate-400 flex flex-wrap justify-between gap-x-6 gap-y-1">
        <span role="status" className={save === "error" || save === "closed" ? "text-amber-300" : ""}>{SAVE_TEXT[save]}</span>
        <span>{addressed} of {QUESTIONS.length} done</span>
      </div>

      {SECTIONS.map((s) => (
        <section key={s.n} className="mb-14" aria-labelledby={`s${s.n}`}>
          <h2 id={`s${s.n}`} className="text-2xl font-serif font-semibold text-white mb-2">{s.n}. {s.title}</h2>
          <p className="text-slate-400 leading-relaxed mb-6">{s.help}</p>
          <div className="space-y-5">
            {QUESTIONS.filter((q) => q.section === s.n && !isAutoSkipped(q, fields)).map((q) => (
              <Card
                key={q.id}
                q={q}
                f={fields[q.id]}
                bullets={preseedBullets(preseed, q.id)}
                preConnected={preConnected}
                flagged={missing.includes(q.id)}
                set={(p) => set(q.id, p)}
              />
            ))}
          </div>
        </section>
      ))}

      <div className="flex flex-wrap items-center gap-5">
        <button
          type="submit"
          disabled={save === "saving" || save === "closed"}
          className="bg-white text-slate-950 px-8 py-4 font-semibold tracking-wide hover:bg-slate-200 transition-colors rounded-sm disabled:opacity-60 cursor-pointer"
        >
          Submit intake
        </button>
        {save === "error" && (
          <button type="button" className={small} onClick={() => void post(answers, false)}>Try saving again</button>
        )}
      </div>
      {missing.length > 0 && <p role="alert" className="text-sm text-amber-300 mt-4">Still needed: {missing.join(", ")}</p>}
    </form>
  );
}
