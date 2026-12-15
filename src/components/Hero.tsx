import Link from "next/link";
import GlobalIntelligence from "@/components/GlobalIntelligence";
import { BookLink, ReadLink } from "@/components/CtaLinks";

// No reach or audience figures and no price on the homepage (council call 2026-12-14; DN-06).
export default function Hero() {
  return (
    <section className="relative bg-slate-950 text-white pt-28 pb-16 px-6 border-b border-slate-800 overflow-hidden">
      <div className="absolute top-1/3 right-0 w-[600px] h-[600px] bg-blue-900/15 rounded-full blur-[120px] pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-[minmax(0,1fr)_320px] gap-10 lg:gap-14 items-center text-center lg:text-left">
        <div>
          <h1 className="text-white text-4xl sm:text-5xl xl:text-6xl font-serif font-bold leading-[1.1] tracking-tight mb-6">
            Your deal has a date. Get an outside read on what buyers and capital are weighing before then.
          </h1>
          <p className="text-slate-300 text-lg leading-relaxed mb-8 max-w-3xl mx-auto lg:mx-0">
            A contract, a raise, an energization milestone. We show where storage, solar, firm-power, large-load, and deep-tech deals stall in committee&mdash;and turn that market research straight into the outreach, meeting prep, and investor materials your team sends.
          </p>

          <div className="flex flex-col sm:flex-row gap-x-6 gap-y-4 items-center justify-center lg:justify-start">
            <ReadLink
              from="home"
              className="inline-block bg-white text-slate-950 px-5 sm:px-8 py-4 font-bold sm:tracking-wide hover:bg-slate-200 transition-colors rounded-sm shadow-xl text-base sm:text-lg"
            >
              Get a free 1-page read on your deal
            </ReadLink>
            <BookLink from="home" className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4">
              or book a 30-min scope call
            </BookLink>
          </div>
          <p className="text-slate-400 text-sm mt-4 max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Calls are 30 minutes. If a lighter sector read or future check-in serves you better than a sprint, we&apos;ll point you straight to it.
          </p>
        </div>

        <div className="w-[220px] h-[220px] lg:w-[320px] lg:h-[320px] mx-auto">
          <GlobalIntelligence />
        </div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto mt-12 pt-8 border-t border-slate-800 text-center lg:text-left">
        <ul className="grid sm:grid-cols-2 gap-4 sm:gap-10 text-slate-300 leading-relaxed">
          <li>
            <Link href="/interconnect" className="hover:text-white transition-colors">
              Built from hundreds of posts across storage, grid, solar, data centers, and firm power
            </Link>
          </li>
          <li>Built and refined over ~5 years</li>
        </ul>
        <p className="text-slate-500 text-sm tracking-wide leading-relaxed mt-8">
          Past engagements in advanced manufacturing, renewable natural gas and private credit. Currently tracking large loads, storage, solar and firm power.
        </p>
      </div>
    </section>
  );
}
