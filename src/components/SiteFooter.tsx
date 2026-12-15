import Link from "next/link";

const LINKS = [
  { href: "/interconnect", label: "The Interconnect" },
  { href: "/for-investors", label: "For Investors" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
  { href: "/privacy", label: "Privacy" },
];

export default function SiteFooter() {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 px-6 py-8 text-sm text-slate-400">
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
        <span>&copy; {new Date().getFullYear()} Cortex Momentum</span>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="hover:text-slate-300 transition-colors">{l.label}</Link>
        ))}
      </div>
    </footer>
  );
}
