import { fmtRating } from "@/lib/format";

type Props = { value: number | null; label?: string; size?: "sm" | "md"; muted?: boolean };

/** Ten hairline segments, filled proportionally, with the value set in tabular figures. */
export function RatingScale({ value, label, size = "md", muted }: Props) {
  const segs = Array.from({ length: 10 }, (_, i) => Math.max(0, Math.min(1, (value ?? 0) - i)));
  return (
    <div className="flex items-center gap-4">
      {label && <span className="w-40 shrink-0 text-sm text-bone/70">{label}</span>}
      <div
        className={`flex flex-1 gap-[3px] ${size === "sm" ? "h-[5px]" : "h-[7px]"}`}
        role="meter"
        aria-valuemin={1}
        aria-valuemax={10}
        aria-valuenow={value ?? undefined}
        aria-label={label}
      >
        {segs.map((f, i) => (
          <span key={i} className="relative flex-1 bg-bone/10">
            <span
              className={`absolute inset-y-0 left-0 ${muted ? "bg-fog" : "bg-brass"}`}
              style={{ width: `${f * 100}%` }}
            />
          </span>
        ))}
      </div>
      <span className={`tnum w-9 text-right ${size === "sm" ? "text-sm" : "text-base"} text-bone`}>{fmtRating(value)}</span>
    </div>
  );
}
