import type { ReactNode } from "react";

export function SectionHeading({ index, eyebrow, title, aside }: { index: string; eyebrow: string; title: ReactNode; aside?: ReactNode }) {
  return (
    <div className="hairline grid grid-cols-12 gap-6 border-t pt-6">
      <div className="col-span-12 flex items-baseline gap-4 md:col-span-3">
        <span className="eyebrow tnum text-brass">№ {index}</span>
        <span className="eyebrow text-fog">{eyebrow}</span>
      </div>
      <h2 className="font-display col-span-12 text-4xl leading-[1.02] text-bone md:col-span-6 md:text-6xl">{title}</h2>
      {aside && <div className="col-span-12 self-end text-sm text-bone/60 md:col-span-3 md:text-right">{aside}</div>}
    </div>
  );
}
