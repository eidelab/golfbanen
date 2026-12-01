import type { ReactNode } from "react";

export function StatStrip({ items }: { items: { label: string; value: ReactNode; note?: string }[] }) {
  return (
    <dl className="hairline grid grid-cols-2 border-y md:grid-cols-6">
      {items.map((it, i) => (
        <div key={it.label} className={`hairline px-5 py-6 ${i > 0 ? "md:border-l" : ""} ${i % 2 ? "border-l md:border-l" : ""} ${i > 1 ? "border-t md:border-t-0" : ""}`}>
          <dt className="eyebrow text-fog">{it.label}</dt>
          <dd className="font-display tnum mt-3 text-3xl text-bone">{it.value}</dd>
          {it.note && <p className="mt-1 text-[11px] text-fog">{it.note}</p>}
        </div>
      ))}
    </dl>
  );
}
