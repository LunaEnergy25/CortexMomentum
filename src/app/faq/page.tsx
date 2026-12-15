import { BookLink } from "@/components/CtaLinks";
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "FAQ | Cortex Momentum",
  description: "Straight answers on what Cortex Momentum is and isn't: data, independence, why a days-long first read isn't shallow, scope, and cost.",
  alternates: { canonical: "/faq" },
};

const faqs = [
  {
    q: "Are you selling data from your LinkedIn audience?",
    a: "No. We never sell data, lists, or person-level information — it never leaves the practice. The audience is a measurement sensor we read, not an asset we rent out. You receive the aggregate read; nothing about any individual.",
  },
  {
    q: "Isn't a read that comes back in days just shallow?",
    a: "The first read is fast because the measurement system has already been running for years — the slow part of a normal study (assembling an audience and gathering enough reactions to mean anything) is already done. A first read is the initial attention picture. Deeper work, and demand-level interview work, takes longer, and we scope that explicitly.",
  },
  {
    q: "How is this different from content marketing or a social agency?",
    a: "We don't run your channels, post on your behalf, produce top-of-funnel content, or manage your LinkedIn. We measure how the market responds to a commercial frame and hand you the read. It's an intelligence practice, not a marketing one.",
  },
  {
    q: "Do you measure demand, or just attention?",
    a: "Attention only — which frames earn study, and where the pushback sits, against each topic's multi-year baseline. Attention can move before demand does, but it isn't proof anyone will buy. Confirming demand is a separate step done through direct peer interviews. We never report attention as if it were demand.",
  },
  {
    q: "If you also work with operating companies, is the diligence read really independent?",
    a: "For diligence engagements we disclose and wall off any prior or concurrent operating-company work touching the target or its direct competitors. The commercial read is delivered independent of any go-to-market engagement.",
  },
  {
    q: "How are engagements structured and what does it cost?",
    a: "Engagements start with a free 1-page commercial read on your sector or live deal. When you have an active committee window or GTM bottleneck to solve, our primary engagement is a fixed-scope 30-day sprint, with scope and fee on /pricing—covering a buyer skepticism map, a market map of the arguments each seat rewards, and message tests on your outreach and committee framing. Further work, if useful, is scoped separately after the sprint.",
  },
  {
    q: "Why this practice and not a larger research firm or advisory?",
    a: "The measurement system has been running continuously for about five years against a real energy and deep-tech audience — the calibration is already built. A larger firm starts a study from scratch, assembles an audience, and takes weeks to return a first read. We return a first read in days because the slow part is already done. Larger firms also deliver reports; we deliver a read scoped to the specific decision in front of you, with no overhead from a general-purpose methodology.",
  },
];

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <main className="bg-slate-950 min-h-screen text-slate-200 font-sans">
      <Navbar />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-3xl mx-auto px-6 py-24 mt-20">
        <h1 className="text-4xl md:text-5xl font-serif font-semibold text-white tracking-tight mb-14">Straight answers</h1>
        <dl className="space-y-12">
          {faqs.map((f) => (
            <div key={f.q} className="border-b border-slate-800 pb-12">
              <dt className="text-xl md:text-2xl font-serif text-white font-semibold mb-4">{f.q}</dt>
              <dd className="text-lg text-slate-200 leading-relaxed">{f.a.split("/pricing").flatMap((t, i) => (i ? [<Link key={i} href="/pricing" className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4">/pricing</Link>, t] : [t]))}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-12">
          <BookLink
            from="faq"
            className="inline-block bg-white text-slate-950 px-10 py-4 font-semibold tracking-wide hover:bg-slate-200 transition-all duration-300 rounded-sm"
          >
            Book a call
          </BookLink>
        </div>
      </div>
    </main>
  );
}
