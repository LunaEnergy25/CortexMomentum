import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import ReadPageClient from "@/components/ReadPageClient";
import { resolveSectorParam } from "@/lib/sectors";

export const metadata: Metadata = {
  title: "A one-page read on your sector | Cortex Momentum",
  description:
    "Pick your sector and get a one-page read on what's moving in your market, where buyer skepticism sits, and what to watch next. Free 1-page PDF.",
  alternates: { canonical: "/read" },
  openGraph: { title: "A one-page read on your sector", url: "/read", siteName: "Cortex Momentum", images: ["/opengraph-image"] },
};

export default async function ReadPage({
  searchParams,
}: {
  searchParams: Promise<{ sector?: string | string[]; slug?: string | string[] }>;
}) {
  const params = await searchParams;
  const initialSector = resolveSectorParam(params.sector ?? params.slug);

  return (
    <main className="bg-slate-950 min-h-screen text-slate-200 font-sans">
      <Navbar />
      <ReadPageClient initialSector={initialSector} />
    </main>
  );
}
