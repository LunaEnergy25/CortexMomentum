import type { Metadata } from "next";
import {
  BAAJA_PATH,
  SEAT_ABOUT,
  SITE,
  NOT_DECIDED_GROUPS,
  calHref,
  formatDate,
  gatesFor,
  gateSectors,
  priorOrdersList,
  hasAnyReopens,
  hideUnlessSeat,
  nextGates,
  provisionById,
  cleanTitle,
  provisions,
  reopensFor,
  seatNotesFor,
  sectorReadsPresent,
  showOnlySeat,
  tracker,
  titleItems,
  asLine,
  citeKey,
  lawLine,
  datePublished,
  usableUrl,
  copyVersion,
  trackEnv,
  CALL_LINE,
  STANDING_LINE,
  APPLICATION_LINE,
  type Gate,
} from "@/lib/baaja";
import { BOOKING_URL } from "@/lib/links";
import BaajaShell, { callout, card, h2, h3, link, prose, section } from "@/components/baaja/BaajaShell";
import Selectors from "@/components/baaja/Selectors";
import ChangedBadge from "@/components/baaja/ChangedBadge";
import { AlertLink, CalLink, ReadFormLinks } from "@/components/baaja/Links";
import LabelKey from "@/components/baaja/LabelKey";
import BaajaForm from "@/components/baaja/BaajaForm";
import NextUpActions from "@/components/baaja/NextUpActions";
import PrintExpander from "@/components/baaja/PrintExpander";
import BaajaTracker from "@/components/baaja/BaajaTracker";

const TITLE = "BAAJA: what happens next";
const DEK = "The timeline for the new permitting law, 2027 to 2028, and what each date puts back on the table.";

export function generateMetadata(): Metadata {
  const preview = process.env.VERCEL_ENV !== "production";
  return {
    title: `${TITLE} | Cortex Momentum`,
    description: tracker.meta.dek,
    alternates: { canonical: BAAJA_PATH },
    robots: preview ? { index: false, follow: false } : undefined,
    openGraph: {
      title: TITLE,
      description: tracker.meta.dek,
      type: "article",
      url: BAAJA_PATH,
      siteName: "Cortex Momentum",
      modifiedTime: tracker.meta.dateModified,
    },
  };
}

const seats = tracker.seats;
const seatLabel = (id: string) => seats.find((s) => s.id === id)?.label ?? id;

function GateStatus({ g }: { g: Gate }) {
  return (
    <p className="text-sm text-slate-400">
      Status: {g.status} (as of {formatDate(g.statusAsOf)})
    </p>
  );
}

function NextView({ seat }: { seat: string }) {
  const gates = nextGates(seat);
  const cls = seat ? showOnlySeat(seat) : "group-data-[seat]/baaja:hidden";
  return (
    <div className={cls}>
      <ol className="space-y-3">
        {gates.map((g) => (
          <li key={g.id} className={card}>
            <p className="text-sm font-semibold text-cyan-300">{g.dateLabel}</p>
            <GateTitle title={g.title} />
            <GateStatus g={g} />
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3 mt-5 print:hidden">
        <CalLink href={calHref(seat, "webcal")} kind="subscribe" seat={seat}>
          Subscribe
        </CalLink>
        <CalLink href={`/baaja/cal/${seat || "all"}.ics`} kind="download" seat={seat}>
          Download .ics
        </CalLink>
        <AlertLink>Email me when this date moves</AlertLink>
      </div>
    </div>
  );
}



function shortTitle(title: string): string {
  const items = titleItems(title);
  if (!items) return title;
  return `Items due on this date: ${items.slice(0, 2).join("; ")}${items.length > 2 ? `; and ${items.length - 2} more` : ""}`;
}

function NextUpView({ seat }: { seat: string }) {
  const future = gatesFor(seat).filter((g) => g.date >= tracker.meta.asOf);
  // Candidates: gates with a seat sentence (this seat's, or any seat's when none is chosen).
  const hasLine = (g: Gate) => (seat ? reopensFor(g, seat).length > 0 : seats.some((s) => reopensFor(g, s.id).length > 0));
  const withLine = future.filter(hasLine);
  const first = withLine[0] || future[0];
  if (!first) return null;
  // The default, plus each later candidate tied to a project type (picked when that type is chosen).
  const variants = [first, ...withLine.filter((g) => g !== first && gateSectors(g.id).length > 0)];
  const cls = seat ? showOnlySeat(seat) : "group-data-[seat]/baaja:hidden";
  return (
    <div className={cls}>
      {variants.map((g, i) => (
        <NextUpGate key={g.id} g={g} seat={seat} future={future} isDefault={i === 0} />
      ))}
    </div>
  );
}

function NextUpGate({ g, seat, future, isDefault }: { g: Gate; seat: string; future: Gate[]; isDefault: boolean }) {
  const line = seat ? reopensFor(g, seat)[0] : undefined;
  const earlier = future.find((x) => x.date < g.date);
  return (
    <div
      data-nextup-variant
      data-nextup-seat={seat}
      data-nextup-default={isDefault ? "1" : "0"}
      data-gate-sectors={gateSectors(g.id).join(" ")}
      hidden={!isDefault}
    >
      <div className="md:flex md:flex-wrap md:items-start md:justify-between md:gap-x-6">
        <div className="min-w-0 md:flex-1">
          <p className="text-sm font-semibold text-cyan-300">
            <span className="text-xs tracking-widest uppercase text-slate-400 font-semibold" aria-hidden="true">
              {seat ? `Next up for ${seatLabel(seat)}` : "Next up"}
            </span>{" "}
            · {g.dateLabel}
          </p>
          <p className="text-white leading-snug my-1 line-clamp-2 md:line-clamp-none">{shortTitle(g.title)}</p>
          <div className={seat ? "hidden md:block" : ""}>
            <GateStatus g={g} />
          </div>
          {line && <p className="text-slate-300 text-sm leading-snug mt-2 max-w-2xl line-clamp-3 md:line-clamp-none">{line}</p>}
          {earlier && (
            <p className="text-slate-400 text-sm leading-snug mt-1 line-clamp-1 md:line-clamp-none">
              Before that:{" "}
              <a href={`#${earlier.id}`} className="underline underline-offset-4 hover:text-slate-200">
                {earlier.dateLabel}, {shortTitle(earlier.title)}
              </a>
              .
            </p>
          )}
        </div>
        <NextUpActions seat={seat} seatLabel={seat ? seatLabel(seat) : "all seats"} gate={g.id} calHref={calHref(seat, "webcal")} />
      </div>
    </div>
  );
}

function ReopensList({ gate, seat }: { gate: Gate; seat: string }) {
  const lines = reopensFor(gate, seat);
  if (!lines.length) return null;
  return (
    <>
      {lines.map((l, i) => (
        <p key={i} className="text-slate-300 text-base leading-relaxed mt-2">
          {l}
        </p>
      ))}
    </>
  );
}

export default function BaajaPage() {
  const { meta } = tracker;
  const reads = tracker.sectorReads ?? {};
  const showRead = sectorReadsPresent() || hasAnyReopens();
  const timeline = gatesFor("");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: meta.dek,
    datePublished,
    dateModified: meta.dateModified,
    image: `${SITE}${BAAJA_PATH}/opengraph-image`,
    mainEntityOfPage: `${SITE}${BAAJA_PATH}`,
    author: { "@type": "Organization", name: "Cortex Momentum", url: SITE },
    publisher: { "@type": "Organization", name: "Cortex Momentum", url: SITE },
  };

  // Rows in "not decided", grouped by what they wait on.
  const groups = NOT_DECIDED_GROUPS.map((gr) => {
    const rows = tracker.notDecided
      .filter((r) => r.movingClass === gr.key)
      .map((r) => ({
        ...r,
        sectors: provisionById[r.id]?.sectors ?? ["all"],
        what: provisionById[r.id]?.deadlineLabel === r.deadlineLabel ? provisionById[r.id]?.deadlineWhat : null,
        title: cleanTitle(provisionById[r.id]?.plainTitle ?? r.plainTitle, r.provision),
      }));
    return { ...gr, rows };
  }).filter((gr) => gr.rows.length > 0);

  return (
    <BaajaShell
      eyebrow="The Interconnect · Permitting law"
      title={TITLE}
      dek={DEK}
      backHref="/interconnect"
      backLabel="The Interconnect"
      path={BAAJA_PATH}
      lawLine={lawLine}
      asOf={meta.asOf}
      meta={
        <>
          <span>Last changed {formatDate(meta.dateModified)}</span>
          {meta.lastChecked >= meta.dateModified && <span>Last checked {formatDate(meta.lastChecked)}</span>}
          <ChangedBadge dateModified={meta.dateModified} />
        </>
      }
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PrintExpander />
      <BaajaTracker page="hub" copyVersion={copyVersion} env={trackEnv} />
      <div id="baaja-root" className="group/baaja">
        <section className="border border-slate-800 bg-slate-900/40 rounded-sm px-4 py-2.5 md:px-5 md:py-4" aria-labelledby="nextup" data-section="next_up">
          <h2 id="nextup" className="sr-only">Next up</h2>
          <NextUpView seat="" />
          {seats.map((s) => (
            <NextUpView key={s.id} seat={s.id} />
          ))}
        </section>
        <section className="js-only mt-4 md:mt-5 print:hidden" aria-labelledby="pick">
          <h2 id="pick" className="sr-only">Choose your seat and project type</h2>
          <Selectors seats={seats} sectors={tracker.sectors} />
        </section>

        {showRead && (
          <section className={`${section} !mt-5 !pt-4 !border-t-0 flex flex-col`} aria-labelledby="read" data-section="our_read">
            <h2 id="read" className={`${h2} [order:-3] !mb-2`}>What happens next under BAAJA: our read</h2>
            <p className="text-xs text-slate-400 mb-4 [order:-3]">This describes what the enacted text provides. It is not legal advice.</p>
            {reads.all && (
              <div data-read-all>
                <h3 className={h3}>For every project</h3>
                <SectorRead id="all" />
              </div>
            )}
            <p data-read-hint className="text-slate-400 text-sm mb-4 group-data-[seat]/baaja:hidden">
              Choose a seat or a project type above for the dates that reopen decisions for you.
            </p>
            <div data-shared hidden>
              <h3 className={h3} data-shared-head></h3>
              <ul data-shared-list className="list-disc pl-6 space-y-2 text-slate-300 leading-relaxed mb-4"></ul>
              <p data-shared-next className="text-slate-300 mb-4"></p>
            </div>
            {tracker.sectors
              .filter((s) => s.id !== "all" && reads[s.id])
              .map((s) => (
                <div key={s.id} data-read-sector={s.id} data-label={s.label}>
                  <h3 className={h3}>{s.label}</h3>
                  <SectorRead id={s.id} />
                </div>
              ))}
            {seats.map((s) => {
              const withText = timeline.filter((g) => reopensFor(g, s.id).length > 0);
              const notes = seatNotesFor(s.id);
              if (!withText.length && !notes.length) return null;
              return (
                <details key={s.id} data-seat-block={s.id} className={`${hideUnlessSeat([s.id])} mt-6 border border-slate-800 rounded-sm group-data-[seat]/baaja:[order:-2]`}>
                  <summary className="cursor-pointer p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
                    <h3 className="inline text-lg font-serif font-semibold text-white">
                      What each date puts back on the table: {s.label}
                    </h3>
                  </summary>
                  <ul className="space-y-4 px-4 pb-4">
                    {notes.map((n, i) => (
                      <li key={`note-${i}`} data-seat-note>
                        <p className="text-sm font-semibold text-slate-400">{n.label}</p>
                        <p className="text-slate-300 text-base leading-relaxed mt-2">{n.text}</p>
                      </li>
                    ))}
                    {withText.map((g) => (
                      <li key={g.id}>
                        <p className="text-sm font-semibold text-cyan-300">{g.dateLabel}</p>
                        <ReopensList gate={g} seat={s.id} />
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
            <ReadFormLinks />
          </section>
        )}

        <section className={section} aria-labelledby="next" data-section="next_gates">
          <h2 id="next" className={h2}>Next gates and calendar</h2>
          <NextView seat="" />
          {seats.map((s) => (
            <NextView key={s.id} seat={s.id} />
          ))}
          <p className="text-sm text-slate-400 mt-4">
            Calendar apps pick up changes within about a day.
          </p>
        </section>

        {reads.data_center && (
          <section className={section} aria-labelledby="dc" data-section="data_centers">
            <h2 id="dc" className={h2}>BAAJA data center provisions: impact on data centers</h2>
            <SectorRead id="data_center" />
            <p className="mt-4">
              <a href={`${BAAJA_PATH}/provisions#sector=data_center`} data-track="carry" data-track-dir="hub_to_provisions" className={link}>
                All data center provisions
              </a>
            </p>
          </section>
        )}

        <section className={section} aria-labelledby="open" data-section="not_decided">
          <h2 id="open" className={h2}>Not decided yet</h2>
          <p className="text-slate-400 mb-6">
            Provisions where the text leaves the next step to an agency, to appropriators or to guidance. Each row names who acts next.
          </p>
          <div className="space-y-4">
            {groups.map((gr, gi) => {
              const head = gr.rows.slice(0, 5);
              const rest = gr.rows.slice(5);
              return (
                <details key={gr.key} data-group data-track="nd-group" data-track-group={gr.key} open={gi === 0} className="border border-slate-800 rounded-sm">
                  <summary className="cursor-pointer p-4 text-white font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
                    {gr.heading} (<span data-count>{gr.rows.length}</span>)
                  </summary>
                  <div className="px-4 pb-4">
                    <ul className="space-y-3">{head.map((r) => <Row key={r.id} r={r} />)}</ul>
                    {rest.length > 0 && (
                      <details className="mt-3">
                        <summary className="cursor-pointer text-sm text-cyan-300 hover:text-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
                          Show all <span data-count>{gr.rows.length}</span>
                        </summary>
                        <ul className="space-y-3 mt-3">{rest.map((r) => <Row key={r.id} r={r} />)}</ul>
                      </details>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        </section>

        <section className={section} aria-labelledby="timeline" data-section="timeline">
          <h2 id="timeline" className={h2}>Timeline: every dated gate</h2>
          <ol className="space-y-4">
            {timeline.map((g) => (
              <li key={g.id} id={g.id} data-track="gate" data-track-id={g.id} className={`${card} ${hideUnlessSeat(g.seats)} scroll-mt-28`}>
                <p className="text-sm font-semibold text-cyan-300">{g.dateLabel}</p>
                <GateTitle title={g.title} />
                <GateStatus g={g} />
                {g.seats.length > 0 && (
                  <p className="text-sm text-slate-400 mt-1">{g.seats.map(seatLabel).join(", ")}</p>
                )}
                {seats.map((s) =>
                  reopensFor(g, s.id).length ? (
                    <div key={s.id} className={showOnlySeat(s.id)}>
                      <ReopensList gate={g} seat={s.id} />
                    </div>
                  ) : null,
                )}
                {seats.some((s) => reopensFor(g, s.id).length > 0) && (
                  <details className="mt-3" data-track="all-seats" data-track-id={g.id}>
                    <summary className="cursor-pointer text-sm text-cyan-300 hover:text-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
                      Show all seats
                    </summary>
                    <div className="mt-2 space-y-3">
                      {seats.map((s) =>
                        reopensFor(g, s.id).length ? (
                          <div key={s.id}>
                            <p className="text-sm font-semibold text-white">{s.label}</p>
                            <ReopensList gate={g} seat={s.id} />
                          </div>
                        ) : null,
                      )}
                    </div>
                  </details>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section className={section} aria-labelledby="text" data-section="reference">
          <h2 id="text" className={h2}>Reference: the text, explained</h2>
          <div className={prose}>
            <p>
              Each provision comes with a short summary, who is affected, the agency that acts and the statute&apos;s own words.
            </p>
            <p>
              <a href={`${BAAJA_PATH}/provisions`} data-carry={`${BAAJA_PATH}/provisions`} data-track="carry" data-track-dir="hub_to_provisions" className={link}>
                Read all {provisions.length} provisions
              </a>
            </p>
          </div>
          <LabelKey />
          <h3 className={`${h3} mt-8`}>Which text passed</h3>
          <ul className="space-y-3 text-slate-300 leading-relaxed list-disc pl-6">
            {tracker.textVersion.map((t) => (
              <li key={t.id}>{t.text}</li>
            ))}
          </ul>
          {priorOrdersList().length > 0 && (
            <>
              <h3 className={`${h3} mt-8`}>Earlier FERC orders, and projects already in a queue</h3>
              <ul className="space-y-3 text-slate-300 leading-relaxed list-disc pl-6">
                {priorOrdersList().map((o, i) => (
                  <li key={i} data-cite={citeKey(o.ledger)}>
                    {o.section && <span className="text-slate-400 text-sm">{o.section}: </span>}
                    {o.text}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className={section} aria-labelledby="talk">
          <h2 id="talk" className={h2}>Talk it through</h2>
          <div className={`${prose} space-y-1`}>
            {seats.map((s) => (
              <p key={s.id} className={`${showOnlySeat(s.id)} !mb-2`}>
                {SEAT_ABOUT[s.id]}
              </p>
            ))}
            <p>{CALL_LINE}</p>
          </div>
          <div id="baaja-form" data-section="form" className={`js-only ${callout} mt-6 max-w-xl scroll-mt-28 print:hidden`}>
            <BaajaForm />
          </div>
          <p className="mt-6 print:hidden">
            <a href={BOOKING_URL} data-track="booking" data-track-location="bridge" target="_blank" rel="noopener noreferrer" className={link}>
              Book a call
            </a>
          </p>
        </section>

        <section className={section} aria-labelledby="sources">
          <h2 id="sources" className={h2}>Sources</h2>
          <SourceList items={tracker.sources.filter((x) => x.group !== "background")} />
          {tracker.sources.some((x) => x.group === "background") && (
            <>
              <h3 className={`${h3} mt-8`}>Background reading</h3>
              <SourceList items={tracker.sources.filter((x) => x.group === "background")} />
            </>
          )}
          <p className="text-sm text-slate-400 mt-6">
            Method: we read the enacted text provision by provision and count each clock from enactment on December 3, 2026. A date labelled &ldquo;about&rdquo; is counted from that day.
          </p>
          <p className="text-sm text-slate-300 mt-3">
            {STANDING_LINE} {APPLICATION_LINE}
          </p>
        </section>
      </div>
    </BaajaShell>
  );
}

function Line({ text, medium }: { text: string; medium?: boolean }) {
  return (
    <>
      {text}
      {medium && <span className="text-slate-400 text-sm"> (our reading of the text)</span>}
    </>
  );
}

function SectorRead({ id }: { id: string }) {
  const r = tracker.sectorReads?.[id];
  if (!r) return null;
  const lines = (r.lines ?? []).map(asLine);
  const next = r.nextDate ? asLine(r.nextDate) : null;
  return (
    <>
      {lines.length > 0 && (
        <ul className="list-disc pl-6 space-y-2 text-slate-300 leading-relaxed mb-4">
          {lines.map((l, i) => (
            <li key={l.rowId ?? i} data-cite={citeKey(l.ledger)}>
              <Line {...l} />
            </li>
          ))}
        </ul>
      )}
      {next && (
        <p className="text-slate-300" data-next-cite={citeKey(next.ledger)}>
          <strong className="text-white">Next date:</strong> <Line {...next} />
        </p>
      )}
      {typeof r.nextDateNote === "string" && r.nextDateNote.trim() !== "" && (
        <p className="text-slate-400 text-sm mt-1">{r.nextDateNote}</p>
      )}
    </>
  );
}

function GateTitle({ title }: { title: string }) {
  const items = titleItems(title);
  if (!items) return <p className="text-white leading-snug my-1">{title}</p>;
  return (
    <div className="my-1">
      <p className="text-white leading-snug">Items due on this date:</p>
      <ul className="list-disc pl-5 mt-1 space-y-0.5 text-slate-200 text-sm leading-snug">
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
}

function Row({ r }: { r: { id: string; section: string; title: string; agency: string; deadlineLabel: string | null; nextDateLabel?: string | null; nextActor?: string | null; what?: string | null; sectors: string[] } }) {
  const general = r.sectors.length === 1 && r.sectors[0] === "all";
  return (
    <li data-sectors={r.sectors.join(" ")} className={card}>
      <p className="text-sm text-slate-400">{r.section}</p>
      <p className="text-white leading-snug my-1">
        <a href={`${BAAJA_PATH}/provisions#${r.id}`} data-carry={`${BAAJA_PATH}/provisions`} data-open={r.id} data-track="carry" data-track-dir="hub_to_provisions" className={link}>
          {r.title}
        </a>
      </p>
      <p className="text-sm text-slate-400">
        Next to act: {r.nextActor ?? r.agency}
        {r.nextDateLabel ?? r.deadlineLabel ? ` · ${r.nextDateLabel ?? (r.what ? r.what + " " : "") + r.deadlineLabel}` : ""}
        {general ? " · Applies to every project" : ""}
      </p>
    </li>
  );
}

function SourceList({ items }: { items: typeof tracker.sources }) {
  return (
    <ul className="space-y-2 text-slate-300 text-base list-disc pl-6">
      {items.map((s) => {
        const href = usableUrl(s.url);
        return (
          <li key={s.id}>
            {href ? (
              <a href={href} data-track="source" data-track-id={s.id} data-track-group={s.group ?? "primary"} target="_blank" rel="noopener noreferrer" className={link}>
                {s.label}
              </a>
            ) : (
              s.label
            )}{" "}
            {typeof s.seat === "string" && s.seat.trim() !== "" && <span className="text-slate-400">({seatLabel(s.seat)})</span>}
          </li>
        );
      })}
    </ul>
  );
}
