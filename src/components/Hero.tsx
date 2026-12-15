import Link from "next/link";
import { BookLink, ReadLink } from "@/components/CtaLinks";

// No reach or audience figures and no price on the homepage (council call 2026-12-14; DN-06).
export default function Hero() {
  return (
    <section className="relative bg-slate-950 text-white pt-24 md:pt-28 pb-16 px-6 border-b border-slate-800 overflow-hidden">
      <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1fr)_380px] gap-10 lg:gap-12 items-center text-left">
        <div>
          <h1 className="text-white text-3xl sm:text-5xl xl:text-6xl font-serif font-bold leading-[1.12] tracking-tight mb-5">
            Your deal has a date. Get an outside read on what buyers and capital are weighing before then.
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-7 max-w-2xl">
            A contract, a raise, an energization milestone. We show where storage, solar, firm-power, large-load, and deep-tech deals stall in committee&mdash;and turn that market research straight into the outreach, meeting prep, and investor materials your team sends.
          </p>

          <div className="flex flex-col sm:flex-row gap-x-6 gap-y-3 items-stretch sm:items-center justify-start">
            <ReadLink
              from="home"
              className="inline-flex items-center justify-center min-h-[48px] bg-white text-slate-950 px-6 sm:px-8 py-3.5 font-bold sm:tracking-wide hover:bg-slate-200 transition-colors rounded-sm shadow-xl text-base sm:text-lg"
            >
              Get a free 1-page sector read
            </ReadLink>
            <BookLink
              from="home"
              className="inline-flex items-center justify-center sm:justify-start min-h-[44px] py-2 text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
            >
              or book a 30-min scope call
            </BookLink>
          </div>
          <p className="text-slate-400 text-sm mt-3 max-w-xl leading-relaxed">
            Calls are 30 minutes. If a lighter sector read or future check-in serves you better than a sprint, we&apos;ll point you straight to it.
          </p>
        </div>

        <aside
          aria-label="Sample one-page sector read structure"
          className="bg-slate-900/70 border border-slate-800 rounded-sm p-5 sm:p-6 shadow-xl"
        >
          <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-800">
            <span className="text-[11px] font-semibold tracking-widest uppercase text-teal-400">
              1-Page Sector Read · PDF
            </span>
            <span className="text-[11px] text-slate-400">Free</span>
          </div>
          <p className="font-serif font-semibold text-lg text-white leading-snug mb-3">
            What buyers and capital are weighing in your sector
          </p>
          <ul className="space-y-2.5 text-sm text-slate-300 leading-snug mb-4">
            <li className="flex gap-2.5">
              <span className="text-teal-400 font-semibold shrink-0">01</span>
              <span><strong className="text-white font-medium">Where it stands:</strong> dated rulings, filings and company results behind the sector&apos;s constraint.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="text-teal-400 font-semibold shrink-0">02</span>
              <span><strong className="text-white font-medium">If you sell into this:</strong> what your buyer is exposed to, and what that changes about the sale.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="text-teal-400 font-semibold shrink-0">03</span>
              <span><strong className="text-white font-medium">What to watch:</strong> the next rulings and results, as of the date on the page.</span>
            </li>
          </ul>
          <ReadLink
            from="home"
            className="inline-flex items-center min-h-[44px] text-sm font-semibold text-cyan-300 hover:text-cyan-200 underline underline-offset-4"
          >
            Preview &amp; open your sector PDF &rarr;
          </ReadLink>
        </aside>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto mt-10 pt-7 border-t border-slate-800 text-left">
        <ul className="grid sm:grid-cols-2 gap-4 sm:gap-10 text-slate-300 leading-relaxed">
          <li>
            <Link href="/interconnect" className="hover:text-white transition-colors">
              Ongoing commercial tracking across storage, grid, solar, large-load power, and firm capacity
            </Link>
          </li>
          <li>Built and refined over ~5 years</li>
        </ul>
        <p className="text-slate-500 text-sm tracking-wide leading-relaxed mt-6">
          Past engagements in advanced manufacturing, renewable natural gas and private credit. Currently tracking large loads, storage, solar and firm power.
        </p>
      </div>
    </section>
  );
}
