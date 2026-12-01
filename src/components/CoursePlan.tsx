import type { CourseGeometry } from "@/lib/types";

type Props = {
  geometry: CourseGeometry | null;
  variant?: "hero" | "card";
  animate?: boolean;
  className?: string;
  title?: string;
};

/**
 * Line drawing of a course from OpenStreetMap geometry: outline, fairways,
 * greens, bunkers, water and hole lines. Serves as the placeholder until
 * aerial media exists for the course.
 */
export function CoursePlan({ geometry: g, variant = "card", animate = false, className = "", title }: Props) {
  if (!g) return <ContourField className={className} />;
  const pad = Math.max(g.w, g.h) * 0.08;
  const vb = `${-pad} ${-pad} ${g.w + pad * 2} ${g.h + pad * 2}`;
  const hero = variant === "hero";
  return (
    <svg
      viewBox={vb}
      preserveAspectRatio="xMidYMid meet"
      className={`${animate ? "plan-draw" : ""} ${className}`}
      role="img"
      aria-label={title ? `Banekart: ${title}` : "Banekart"}
    >
      <g fill="none" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke">
        {g.outline.map((d, i) => (
          <path
            key={`o${i}`}
            d={d}
            className="plan-outline"
            pathLength={1}
            stroke="var(--color-brass)"
            strokeOpacity={0.8}
            strokeWidth={hero ? 1.6 : 2.4}
            fill="var(--color-forest)"
            fillOpacity={0.55}
          />
        ))}
        {g.water.map((d, i) => (
          <path key={`w${i}`} d={d} fill="var(--color-loch)" stroke="#3d5860" strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
        ))}
        {g.fairways.map((d, i) => (
          <path key={`f${i}`} d={d} fill="var(--color-moss)" stroke="var(--color-fern)" strokeWidth={0.6} vectorEffect="non-scaling-stroke" />
        ))}
        {g.tees.map((d, i) => (
          <path key={`t${i}`} d={d} fill="var(--color-fern)" />
        ))}
        {g.bunkers.map((d, i) => (
          <path key={`b${i}`} d={d} fill="var(--color-bone)" fillOpacity={0.55} />
        ))}
        {g.greens.map((d, i) => (
          <path key={`g${i}`} d={d} fill="var(--color-brass-light)" fillOpacity={0.85} />
        ))}
        {hero &&
          g.holes.map((d, i) => (
            <path
              key={`h${i}`}
              d={d}
              stroke="var(--color-bone)"
              strokeOpacity={0.45}
              strokeWidth={0.75}
              strokeDasharray="2 4"
              vectorEffect="non-scaling-stroke"
            />
          ))}
      </g>
    </svg>
  );
}

/** Fallback when no geometry exists: quiet topographic contour field. */
export function ContourField({ className = "" }: { className?: string }) {
  const lines = Array.from({ length: 14 }, (_, i) => {
    const y = 40 + i * 38;
    return `M-20 ${y} C 160 ${y - 40 + (i % 3) * 20}, 320 ${y + 50}, 520 ${y - 10} S 860 ${y + 30}, 1020 ${y - 20}`;
  });
  return (
    <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      {lines.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="var(--color-brass)" strokeOpacity={0.14 + (i % 4) * 0.04} strokeWidth={1} />
      ))}
    </svg>
  );
}
