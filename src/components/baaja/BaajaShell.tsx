import Link from "next/link";
import Navbar from "@/components/Navbar";
import { STANDING_LINE, formatDate } from "@/lib/baaja";

/* Page shell for the BAAJA pages: ReadLayout's header block and prose classes,
   wider, and without the sector-read form. */

export const prose = [
  "text-lg text-slate-300 leading-relaxed",
  "[&_p]:mb-5",
  "[&_strong]:text-white [&_strong]:font-semibold",
  "[&_a]:text-cyan-300 [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-cyan-200",
].join(" ");

export const h2 = "text-2xl md:text-3xl font-serif font-semibold text-white tracking-tight mb-5";
export const h3 = "text-xl font-serif font-semibold text-white mb-3";
export const card = "border border-slate-800 bg-slate-900/40 rounded-sm p-5";
export const callout = "bg-slate-900/60 border border-slate-800 rounded-sm p-6";
export const link = "text-cyan-300 hover:text-cyan-200 underline underline-offset-4";
export const section = "border-t border-slate-800 pt-10 mt-12 scroll-mt-28";

export default function BaajaShell({
  eyebrow,
  title,
  dek,
  backHref,
  backLabel,
  carry = false,
  lawLine,
  path,
  asOf,
  meta,
  children,
}: {
  eyebrow: string;
  title: string;
  dek: string;
  backHref: string;
  backLabel: string;
  carry?: boolean;
  lawLine?: string;
  path: string;
  asOf: string;
  meta?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="baaja-page bg-slate-950 min-h-screen text-slate-200 font-sans">
      <noscript>
        <style>{".js-only{display:none!important}"}</style>
      </noscript>
      <Navbar />
      <article className="max-w-5xl mx-auto px-6 pt-24 md:pt-24 md:pt-28 pb-16 min-w-0 overflow-x-clip">
        {carry ? (
          <a href={backHref} data-carry={backHref} data-track="carry" data-track-dir="provisions_to_hub" className="text-sm text-slate-400 hover:text-slate-200 transition-colors print:hidden">
            &larr; {backLabel}
          </a>
        ) : (
          <Link href={backHref} className="text-sm text-slate-400 hover:text-slate-200 transition-colors print:hidden">
            &larr; {backLabel}
          </Link>
        )}
        <p className="text-sm font-medium tracking-widest uppercase text-cyan-400 mt-3 md:mt-6 mb-2 md:mb-3">{eyebrow}</p>
        <h1 className="text-4xl md:text-5xl font-serif font-semibold text-white tracking-tight leading-tight mb-3 md:mb-4">{title}</h1>
        <p className="text-base md:text-xl text-slate-300 leading-snug md:leading-relaxed mb-2 md:mb-3 max-w-3xl">{dek}</p>
        <p className="text-xs md:text-sm text-slate-400 leading-snug mb-4 [&>span]:mr-3 [&>span]:inline">
          {lawLine && <span>{lawLine}</span>}
          <span>{STANDING_LINE}</span>
          {meta}
        </p>
        <p className="hidden print:block text-sm">
          cortexmomentum.com{path} &middot; as of {formatDate(asOf)}
        </p>
        {children}
      </article>
    </main>
  );
}
