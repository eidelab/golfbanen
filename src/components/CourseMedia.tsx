import type { Course, CourseGeometry } from "@/lib/types";
import { CoursePlan } from "./CoursePlan";

type Props = {
  course: Course;
  geometry: CourseGeometry | null;
  variant?: "hero" | "card";
  className?: string;
  priority?: boolean;
};

/** Chooses aerial video → poster image → drawn course plan. */
export function CourseMedia({ course, geometry, variant = "card", className = "", priority }: Props) {
  const { video, poster: full, thumb } = course.media;
  const poster = variant === "card" ? (thumb ?? full) : full;
  // Cards show the still only; video plays in heroes.
  if (video && variant === "hero") {
    return (
      <video
        className={`h-full w-full object-cover ${className}`}
        src={video}
        poster={full}
        autoPlay
        muted
        loop
        playsInline
        preload={priority ? "auto" : "metadata"}
        aria-label={`Flyfoto av ${course.name}`}
      />
    );
  }
  if (poster) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={poster}
        alt={`Flyfoto av ${course.name}`}
        className={`h-full w-full object-cover ${className}`}
        loading={priority ? "eager" : "lazy"}
      />
    );
  }
  return (
    <div className={`grain relative h-full w-full overflow-hidden bg-ink ${className}`}>
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to right, color-mix(in oklab, var(--color-bone) 6%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--color-bone) 6%, transparent) 1px, transparent 1px)",
          backgroundSize: variant === "hero" ? "64px 64px" : "28px 28px",
        }}
      />
      <CoursePlan
        geometry={geometry}
        variant={variant}
        animate={variant === "hero"}
        title={course.name}
        className={`absolute inset-0 h-full w-full ${variant === "hero" ? "p-[6%]" : "p-[10%]"}`}
      />
    </div>
  );
}
