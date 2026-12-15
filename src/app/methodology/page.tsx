import { BookLink } from "@/components/CtaLinks";
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import TheInstrument from "@/components/sections/TheInstrument";

export const metadata: Metadata = {
  title: "How It Works | Cortex Momentum",
  description: "Commercial intelligence built to survive committee review: independent buyer and market evidence your committee can check line by line, and why attention is not demand.",
  alternates: { canonical: "/methodology" },
};

export default function MethodologyPage() {
  return (
    <main className="bg-slate-950 min-h-screen text-slate-200 font-sans">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 pt-32 pb-8 text-center">
        <p className="text-sm font-medium tracking-widest uppercase text-cyan-400 mb-4">How It Works</p>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-semibold text-white tracking-tight leading-tight mb-6">
          Commercial intelligence built to survive committee review
        </h1>
        <p className="text-xl text-slate-300 leading-relaxed">
          Independent buyer and market evidence your committee can check line by line.
        </p>
      </div>
      <TheInstrument />

      {/* Closing CTA */}
      <section className="bg-slate-950 py-20 md:py-28 px-6 border-t border-slate-800 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-serif text-white font-semibold tracking-tight mb-6">
            See the instrument applied to a real decision.
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed mb-10">
            Bring a deal in committee, a thesis to stress-test, or a transaction to read. We scope the engagement to the specific decision in front of you.
          </p>
          <BookLink
            from="methodology"
            className="inline-block bg-white text-slate-950 px-10 py-4 font-semibold tracking-wide hover:bg-slate-200 transition-all duration-300 rounded-sm"
          >
            Book a call
          </BookLink>
          <p className="text-slate-500 text-sm mt-4">Calls are 30 minutes. If a lighter sector read or future check-in serves you better than a sprint, we&apos;ll point you straight to it.</p>
          <p className="mt-6">
            <Link href="/case-studies" className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4 text-sm">
              Or see the full engagement record &rarr;
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
