import { BookLink, ReadLink } from "@/components/CtaLinks";
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import SprintOffer from "@/app/pricing/SprintOffer";

export const metadata: Metadata = {
  title: "For Operators — Deal Rescue | Cortex Momentum",
  description:
    "Enterprise deals stall in committee — not because your engineering failed, but because every committee member evaluates through a different lens of personal risk. We map buyer skepticism across those seats, map the arguments each seat rewards, and test your messages before they go out.",
  alternates: { canonical: "/for-operators" },
};

export default function ForOperatorsPage() {
  return (
    <main className="bg-slate-950 min-h-screen text-slate-200 font-sans">
      <Navbar />

      {/* Hero */}
      <section className="px-6 pt-32 pb-20 md:pb-28 border-b border-slate-800">
        <div className="max-w-4xl mx-auto">
          <p className="text-sm font-medium tracking-widest uppercase text-cyan-400 mb-5">
            For Operators
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-semibold text-white tracking-tight leading-[1.1] mb-10">
            Your technical case is strong. The deal is still stuck in committee.
          </h1>

          {/* Proof stat */}
          <div className="mb-10 py-8 border-y border-slate-800">
            <p className="text-4xl md:text-5xl font-serif text-white font-semibold">12 Interviews</p>
            <p className="text-slate-400 text-sm mt-1 uppercase tracking-wide font-medium">
              Deal velocity outranked cost savings as the stated decision driver
            </p>
            <p className="text-slate-500 text-xs mt-1">Layer-2 demand finding (n=12, directional) — Cleantech SaaS engagement</p>
          </div>

          <p className="text-lg md:text-xl text-slate-300 leading-relaxed max-w-3xl mb-10">
            The pilot data is clean and your champion is sold &mdash; and the deal still stalls, because
            each person on the buying committee evaluates through a different lens of personal risk, and
            your champion walks in meeting objections nobody briefed them on. We map the skepticism across
            the seats weighing your deal, map the arguments each seat rewards, and test your outreach and
            committee framing before it goes out.{" "}
            <Link href="/methodology" className="text-cyan-300 hover:text-cyan-200 transition-colors underline underline-offset-4">
              How the read works &rarr;
            </Link>
          </p>

          <p className="text-lg md:text-xl text-white leading-relaxed max-w-3xl mb-10">
            A free 1-page commercial read on your sector&mdash;a PDF you can open as soon as you send the form, so you can pressure-test buyer skepticism before committing budget, or hand directly to an internal sponsor.
          </p>

          <div className="text-center">
            <ReadLink
              from="for-operators"
              className="inline-block bg-white text-slate-950 px-8 py-4 font-semibold tracking-wide hover:bg-slate-200 transition-all duration-300 rounded-sm"
            >
              Get your free 1-page sector read
            </ReadLink>
            <p className="mt-4">
              <BookLink from="for-operators" className="inline-flex items-center min-h-[44px] py-2 text-cyan-300 hover:text-cyan-200 underline underline-offset-4">
                or book a 30-min scope call
              </BookLink>
            </p>
            <p className="mt-4 text-slate-400 text-sm">
              Calls are 30 minutes. If a lighter sector read or future check-in serves you better than a sprint, we&apos;ll point you straight to it.
            </p>
          </div>
        </div>
      </section>

      {/* 30-day sprint */}
      <section className="px-6 py-20 md:py-28 bg-slate-900/40 border-b border-slate-800">
        <div className="max-w-3xl mx-auto">
          <SprintOffer />


          <div className="mt-12">
            <Link
              href="/case-studies"
              className="text-cyan-300 hover:text-cyan-200 transition-colors underline underline-offset-4"
            >
              See the full engagement record &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-6 py-20 text-center border-t border-slate-800">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-serif font-semibold text-white tracking-tight mb-8">
            Your next committee is closer than the last one.
          </h2>
          <ReadLink
            from="for-operators"
            className="inline-block bg-white text-slate-950 px-8 py-4 font-semibold tracking-wide hover:bg-slate-200 transition-all duration-300 rounded-sm"
          >
            Get your free 1-page sector read
          </ReadLink>
          <p className="mt-4">
            <BookLink from="for-operators" className="inline-flex items-center min-h-[44px] py-2 text-cyan-300 hover:text-cyan-200 underline underline-offset-4">
              or book a 30-min scope call
            </BookLink>
          </p>
          <p className="mt-6 text-slate-300 text-sm leading-relaxed">
            We take a small number of engagements where the work can move a decision in front of you. If a lighter sector read or future check-in serves you better than a sprint, we&apos;ll point you straight to it.
          </p>
          <p className="mt-4 text-slate-400 text-sm">
            Not at a live deal yet?{" "}
            <Link
              href="/interconnect"
              className="text-cyan-300 hover:text-cyan-200 transition-colors"
            >
              See the energy threads we&apos;re tracking &rarr;
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
