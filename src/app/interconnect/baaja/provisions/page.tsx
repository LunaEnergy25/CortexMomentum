import type { Metadata } from "next";
import {
  BAAJA_PATH,
  SITE,
  STANDING_LINE,
  APPLICATION_LINE,
  cleanTitle,
  datePublished,
  effectLabel,
  entryText,
  entryDate,
  formatDate,
  lawLine,
  copyVersion,
  trackEnv,
  movingLabel,
  provisions,
  quotes,
  sectorLabel,
  tracker,
} from "@/lib/baaja";
import LabelKey from "@/components/baaja/LabelKey";
import BaajaShell, { link } from "@/components/baaja/BaajaShell";
import ProvisionFilters from "@/components/baaja/ProvisionFilters";
import PrintExpander from "@/components/baaja/PrintExpander";
import { HubFormLinks } from "@/components/baaja/Links";
import BaajaTracker from "@/components/baaja/BaajaTracker";

const PATH = `${BAAJA_PATH}/provisions`;
const TITLE = "BAAJA provisions explained";
const DESC = "BAAJA provisions by project type, including data center provisions: a short summary of each, who is affected, which agency acts and when.";
const DEK = "Each provision with a short summary, who is affected, the agency that acts and the statute's own words.";

export function generateMetadata(): Metadata {
  const preview = process.env.VERCEL_ENV !== "production";
  return {
    title: `${TITLE}: the text, provision by provision | Cortex Momentum`,
    description: DESC,
    alternates: { canonical: PATH },
    robots: preview ? { index: false, follow: false } : undefined,
    openGraph: { title: TITLE, description: DESC, type: "article", url: PATH, siteName: "Cortex Momentum", modifiedTime: tracker.meta.dateModified },
  };
}

const agencyList = (a: string) => a.split(";").map((x) => x.trim()).filter(Boolean);
const chip = "bp-chip";

export default function ProvisionsPage() {
  const agencies = Array.from(new Set(provisions.flatMap((p) => agencyList(p.agency)))).sort((a, b) => a.localeCompare(b));
  const sectorChips = tracker.sectors.filter((s) => s.id !== "all").map((s) => ({ id: s.id, label: s.label, count: s.count }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: DESC,
    datePublished,
    dateModified: tracker.meta.dateModified,
    image: `${SITE}${PATH}/opengraph-image`,
    mainEntityOfPage: `${SITE}${PATH}`,
    author: { "@type": "Organization", name: "Cortex Momentum", url: SITE },
    publisher: { "@type": "Organization", name: "Cortex Momentum", url: SITE },
  };

  return (
    <BaajaShell
      eyebrow="The Interconnect · Permitting law"
      title={TITLE}
      dek={DEK}
      backHref={BAAJA_PATH}
      backLabel="BAAJA: what happens next"
      carry
      lawLine={lawLine}
      path={PATH}
      asOf={tracker.meta.asOf}
      meta={
        <>
          <span>Last changed {formatDate(tracker.meta.dateModified)}</span>
          {tracker.meta.lastChecked >= tracker.meta.dateModified && <span>Last checked {formatDate(tracker.meta.lastChecked)}</span>}
        </>
      }
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PrintExpander />
      <BaajaTracker page="provisions" copyVersion={copyVersion} env={trackEnv} />
      <LabelKey />
      <h2 className="text-2xl md:text-3xl font-serif font-semibold text-white tracking-tight mt-10">BAAJA provisions by project type</h2>
      <div className="mt-6">
        <ProvisionFilters sectors={sectorChips} agencies={agencies} listId="prov-list" />
      </div>
      <ul id="prov-list" className="mt-8 space-y-3">
        {provisions.map((p) => {
          const moving = movingLabel(p);
          const chips = p.sectors.filter((s) => s !== "all");
          const quote = quotes[p.id];
          return (
            <li
              key={p.id}
              data-pid={p.id}
              data-sectors={p.sectors.join(" ")}
              data-agencies={agencyList(p.agency).join("|")}
              data-moving={p.movingClass}
            >
              <details id={p.anchor} data-sec={p.section} className="bp-d">
                <summary className="bp-s">
                  <h3 className="bp-b bp-t">
                    <span className="bp-k">{p.section}</span> {cleanTitle(p.plainTitle, p.provision)}
                  </h3>
                  <span className="bp-c">
                      {(chips.length ? chips : ["all"]).map((s) => (
                        <span key={s} className={chip}>{s === "all" ? "Every project" : sectorLabel(s)}</span>
                      ))}
                      <span className="bp-e">{effectLabel(p)}</span>
                    {(p.deliverables ?? []).map((d, i) => (
                      <span key={`d${i}`} className="bp-m">{entryText(d)}</span>
                    ))}
                    {(p.effectDates ?? []).map((d, i) => (
                      <span key={`e${i}`} className="bp-m">{d.note ? `${entryText(d)}` : `Takes effect ${entryText(d)}`}</span>
                    ))}
                    {moving && <span className="bp-m">{moving}</span>}
                  </span>
                </summary>
                <dl className="bp-dl">
                  <div>
                    <dt className="bp-dt">Summary</dt>
                    <dd>{p.whatChanges}</dd>
                  </div>
                  <div>
                    <dt className="bp-dt">Who is affected</dt>
                    <dd>{p.who}</dd>
                  </div>
                  <div>
                    <dt className="bp-dt">Agency that acts</dt>
                    <dd>{p.agency}</dd>
                  </div>
                  {p.deadlineLabel && !p.deliverables?.length && !p.effectDates?.length && (
                    <div>
                      <dt className="bp-dt">Date</dt>
                      <dd>{p.deadlineWhat ? `${p.deadlineWhat} ${p.deadlineLabel}` : p.deadlineLabel}</dd>
                    </div>
                  )}
                  {(p.deliverables ?? []).map((d, i) => (
                    <div key={`d${i}`}>
                      <dt className="bp-dt">Agency deliverable</dt>
                      <dd>{d.note ? `${d.note}: ${entryDate(d)}` : entryDate(d)}</dd>
                    </div>
                  ))}
                  {(p.effectDates ?? []).map((d, i) => (
                    <div key={`e${i}`}>
                      <dt className="bp-dt">Takes effect</dt>
                      <dd>{d.note ? `${d.note}: ${entryDate(d)}` : entryDate(d)}</dd>
                    </div>
                  ))}
                  {quote && (
                    <div>
                      <dt className="bp-dt">The statute&apos;s words</dt>
                      <dd>
                        <blockquote className="border-l-2 border-slate-600 pl-4 italic text-slate-300">{quote}</blockquote>
                      </dd>
                    </div>
                  )}
                </dl>
              </details>
            </li>
          );
        })}
      </ul>
      <HubFormLinks href={BAAJA_PATH} />
      <p className="text-sm text-slate-300 mt-6">
        {STANDING_LINE} {APPLICATION_LINE}{" "}
        <a href={BAAJA_PATH} data-carry={BAAJA_PATH} data-track="carry" data-track-dir="provisions_to_hub" className={link}>Back to the timeline</a>
      </p>
    </BaajaShell>
  );
}
