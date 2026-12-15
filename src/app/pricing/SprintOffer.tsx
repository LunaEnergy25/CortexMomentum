/* The public paid entry offer. Lives under app/pricing because the price may
   appear only on /pricing and /for-operators (DN-06). */

const SHIPS = [
  "Buyer skepticism map across the seats weighing your deal",
  "A market map of the arguments each seat rewards",
  "Message tests on your outreach and committee framing before it goes out",
];

export default function SprintOffer() {
  return (
    <div>
      <p className="text-sm font-medium tracking-widest uppercase text-cyan-400 mb-4">Primary paid entry</p>
      <h2 className="text-3xl md:text-4xl font-serif font-semibold text-white tracking-tight mb-3">The 30-Day Sprint</h2>
      <p className="text-xl text-white font-semibold mb-6">$6,000 fixed scope</p>
      <p className="text-slate-300 text-lg leading-relaxed mb-10">
        A bounded 30-day engagement with a fixed scope and a fixed fee, built around one live deal bottleneck.
      </p>
      <h3 className="text-white font-semibold text-lg mb-5">What ships in 30 days</h3>
      <ol className="space-y-5">
        {SHIPS.map((s, i) => (
          <li key={s} className="flex gap-6 items-baseline">
            <span className="text-cyan-400 font-serif text-2xl font-semibold leading-none shrink-0" aria-hidden="true">0{i + 1}</span>
            <span className="text-slate-200 text-lg leading-snug">{s}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
