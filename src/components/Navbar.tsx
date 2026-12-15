"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { BookLink } from "@/components/CtaLinks";

const LINKS = [
  { href: "/methodology", label: "How It Works" },
  { href: "/for-operators", label: "For Operators" },
  { href: "/for-investors", label: "For Investors" },
  { href: "/case-studies", label: "Case Studies" },
  { href: "/about", label: "About" },
  { href: "/interconnect", label: "The Interconnect" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
];

/* One copy of each link: a row from xl up, a drawer below that. */
export default function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <nav aria-label="Main" className="fixed top-0 w-full z-50 bg-slate-950/95 xl:bg-slate-950/80 xl:backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-3 xl:gap-6">
        <Link href="/" className="flex items-center gap-2 sm:gap-3 group shrink-0">
          <Image src="/logo.png" alt="" width={64} height={64} className="w-10 h-10 sm:w-16 sm:h-16 object-contain" />
          <span className="font-serif font-bold text-base sm:text-xl 2xl:text-2xl tracking-tight whitespace-nowrap text-white group-hover:text-slate-300 transition-colors">
            Cortex Momentum
          </span>
        </Link>

        <div
          id="site-menu"
          className={`${open ? "flex" : "hidden"} xl:flex flex-col xl:flex-row absolute xl:static top-20 inset-x-0 max-h-[calc(100dvh-5rem)] overflow-y-auto xl:overflow-visible xl:ml-auto xl:items-center xl:gap-6 px-4 sm:px-6 xl:px-0 py-3 xl:py-0 bg-slate-950 xl:bg-transparent border-b border-slate-800 xl:border-0 text-base xl:text-sm font-medium tracking-wide`}
        >
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="py-3 xl:py-0 whitespace-nowrap text-slate-300 hover:text-white transition-colors border-b border-slate-800/60 last:border-0 xl:border-0"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <BookLink
            from="nav"
            className="bg-white text-slate-950 px-3 py-2 text-sm whitespace-nowrap font-semibold hover:bg-slate-200 transition-colors rounded-sm"
          >
            Book a call
          </BookLink>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
            className="xl:hidden w-10 h-10 grid place-items-center text-white border border-slate-700 rounded-sm cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
}
