import { LABEL_KEY } from "@/lib/baajaShared";

/* Collapsed note on what the date and status labels mean. */
export default function LabelKey() {
  return (
    <details data-track="labels" className="mt-4 border border-slate-800 rounded-sm">
      <summary className="cursor-pointer p-3 text-sm text-cyan-300 hover:text-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
        What the labels mean
      </summary>
      <ul className="px-4 pb-3 space-y-2 text-sm text-slate-300 list-disc pl-8">
        {LABEL_KEY.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </details>
  );
}
