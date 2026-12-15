"use client";

import { useState } from "react";
import Link from "next/link";
import ReadRequestForm from "@/components/ReadRequestForm";
import { DEFAULT_READ_PREVIEW, SECTOR_PREVIEWS } from "@/lib/sectors";

export default function ReadPageClient({ initialSector }: { initialSector?: string }) {
  const [selectedSector, setSelectedSector] = useState<string>(initialSector ?? "");
  const preview = (selectedSector && SECTOR_PREVIEWS[selectedSector]) || DEFAULT_READ_PREVIEW;
  const isMatched = Boolean(selectedSector && SECTOR_PREVIEWS[selectedSector]);

  return (
    <div className="max-w-6xl mx-auto px-6 pt-24 md:pt-28 pb-16">
      <div className="max-w-3xl mb-6 md:mb-8">
        <p className="text-xs font-semibold tracking-widest uppercase text-cyan-400 mb-2">
          {isMatched ? `One-Page Sector Read · ${preview.eyebrow}` : "Free One-Page Sector Read"}
        </p>
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-semibold text-white tracking-tight leading-tight mb-3">
          {isMatched ? preview.headline : "A one-page read on your sector"}
        </h1>
        <p className="text-base md:text-lg text-slate-300 leading-relaxed">
          {isMatched
            ? "Dated commercial snapshot: where rules, capital, and buyer skepticism stood on the date shown, and what to watch next. Send the form and your PDF link appears."
            : "Pick your sector to preview the 1-page PDF: where rules, capital, and buyer skepticism sit, and what to watch next. Send the form and the link appears."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-slate-900/70 border border-slate-800 rounded-sm p-5 md:p-6">
          <ReadRequestForm
            source="read-page"
            sector={selectedSector || undefined}
            onSectorChange={setSelectedSector}
            compact
            fullWidthSubmit
          />
        </div>

        <aside
          aria-label="Preview of the one-page sector read PDF"
          className="lg:col-span-7 bg-slate-900/40 border border-slate-800 rounded-sm overflow-hidden"
        >
          <div className="bg-slate-900/90 border-b border-slate-800 px-5 py-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold tracking-widest uppercase text-teal-400">
                Inside the 1-Page PDF · {preview.eyebrow}
              </p>
              <p className="text-lg font-serif font-semibold text-white mt-0.5">{preview.headline}</p>
            </div>
            <span className="text-xs text-slate-400 border border-slate-700 px-2.5 py-1 rounded-sm whitespace-nowrap">
              As of {preview.asOf}
            </span>
          </div>

          <div className="p-5 md:p-6 space-y-4">
            <p className="text-sm text-slate-200 italic leading-relaxed border-l-2 border-teal-400/70 pl-3">
              {preview.summary}
            </p>

            <ul className="space-y-3">
              {preview.highlights.map((item) => (
                <li key={item.label} className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-white font-semibold">{item.label}:</strong> {item.text}
                </li>
              ))}
            </ul>

            <div className="bg-slate-950/80 border border-slate-800 border-l-2 border-l-cyan-400 rounded-sm p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-1">
                {preview.slug === "cross-market" ? "A question to watch in the brief" : "First commercial question in the brief"}
              </p>
              <p className="text-sm font-medium text-white leading-snug">{preview.leadQuestion}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
              <span>1-page PDF · Link appears when you send the form · Dated snapshot, not a forecast</span>
              <Link href="/interconnect" className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4">
                Read the energy threads &rarr;
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
