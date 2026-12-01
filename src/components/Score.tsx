import { fmtRating } from "@/lib/format";

/** Large editorial score, e.g. "8,9" with a brass rule. */
export function Score({ value, caption, className = "" }: { value: number | null; caption?: string; className?: string }) {
  return (
    <div className={`flex flex-col items-start ${className}`}>
      <span className="font-display tnum text-5xl leading-none text-bone md:text-6xl">{fmtRating(value)}</span>
      <span className="mt-3 h-px w-10 bg-brass" />
      {caption && <span className="eyebrow mt-3 text-fog">{caption}</span>}
    </div>
  );
}
