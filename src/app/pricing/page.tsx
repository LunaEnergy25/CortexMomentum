import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import { BookLink, ReadLink } from "@/components/CtaLinks";
import SprintOffer from "./SprintOffer";

export const metadata: Metadata = {
  title: "Pricing | Cortex Momentum",
  description:
    "Start with a free 1-page commercial read on your sector or live deal. The paid entry is a 30-day sprint: $6,000, fixed scope, built around one live deal bottleneck.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <main className="bg-slate-950 min-h-screen text-slate-200 font-sans">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 pt-32 pb-20">
        <h1 className="text-4xl md:text-5xl font-serif font-semibold text-white tracking-tight leading-tight mb-12">
          Pricing
        </h1>

        <section className="border border-cyan-500/40 bg-slate-900/60 rounded-sm p-7 md:p-10 mb-10">
          <p className="text-sm font-medium tracking-widest uppercase text-cyan-400 mb-4">Start here</p>
          <h2 className="text-3xl md:text-4xl font-serif font-semibold text-white tracking-tight mb-3">1-Page Commercial Read</h2>
          <p className="text-xl text-white font-semibold mb-6">Free</p>
          <p className="text-slate-300 text-lg leading-relaxed">
            A free 1-page commercial read on your sector or live deal&mdash;built so you can pressure-test buyer skepticism before committing budget, or hand directly to an internal sponsor.
          </p>
        </section>

        <section className="border border-slate-800 bg-slate-900/40 rounded-sm p-7 md:p-10">
          <SprintOffer />
          <p className="text-slate-400 leading-relaxed mt-10 border-t border-slate-800 pt-6">
            Further work, if useful, is scoped separately after the sprint.
          </p>
        </section>

        <div className="mt-14 text-center space-y-5">
          <ReadLink
            from="pricing"
            className="inline-block bg-white text-slate-950 px-8 py-4 font-bold tracking-wide hover:bg-slate-200 transition-colors rounded-sm text-lg"
          >
            Request your free 1-page read
          </ReadLink>
          <p>
            <BookLink from="pricing" className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4">
              or book a 30-min scope call
            </BookLink>
          </p>
        </div>
      </div>
    </main>
  );
}
