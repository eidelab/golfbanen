import Link from "next/link";
import { placeLabel } from "@/lib/format";
import type { Course, CourseGeometry } from "@/lib/types";
import { fmtNum, fmtRating, TYPE_LABEL } from "@/lib/format";
import { CourseMedia } from "./CourseMedia";

export function CourseCard({ course, geometry, index }: { course: Course; geometry: CourseGeometry | null; index?: number }) {
  const place = placeLabel(course, " · ");
  return (
    <Link href={`/baner/${course.slug}`} className="group block">
      <div className="hairline relative aspect-[4/5] overflow-hidden border transition-colors duration-700 group-hover:border-brass/60">
        <div className="absolute inset-0 transition-transform duration-[1.6s] ease-[var(--ease-slow)] group-hover:scale-[1.04]">
          <CourseMedia course={course} geometry={geometry} />
        </div>
        {course.media.source !== "placeholder" && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/60 via-transparent to-ink/60" />
        )}
        {index != null && <span className="eyebrow tnum absolute left-4 top-4 text-brass">{String(index).padStart(2, "0")}</span>}
        {course.ratings && (
          <span className="font-display tnum absolute right-4 top-3 text-2xl text-bone">{fmtRating(course.ratings.overall)}</span>
        )}
        {course.type && <span className="eyebrow absolute bottom-4 left-4 text-bone/60">{TYPE_LABEL[course.type]}</span>}
      </div>
      <div className="pt-4">
        <p className="eyebrow truncate text-fog">{place || "Norge"}</p>
        <h3 className="font-display mt-2 text-2xl leading-tight text-bone transition-colors group-hover:text-brass-light">{course.name}</h3>
        <dl className="tnum mt-3 flex gap-5 text-xs text-bone/60">
          <div className="flex gap-1.5">
            <dt>Hull</dt>
            <dd className="text-bone">{fmtNum(course.holes)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>Par</dt>
            <dd className="text-bone">{fmtNum(course.par)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>Vanskelighet</dt>
            <dd className="text-bone">{fmtRating(course.difficultyIndex)}</dd>
          </div>
        </dl>
      </div>
    </Link>
  );
}
