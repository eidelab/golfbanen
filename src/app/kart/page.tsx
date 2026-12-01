import type { Metadata } from "next";
import { toMapCourses } from "@/lib/courses";
import { CourseMap } from "@/components/CourseMap";

export const metadata: Metadata = { title: "Kart over golfbaner i Norge" };

export default function KartPage() {
  const courses = toMapCourses();
  return (
    <section className="relative">
      <CourseMap courses={courses} className="h-[100svh]" />
      <div className="pointer-events-none absolute left-6 top-24 md:left-10 md:top-32">
        <p className="eyebrow text-brass">Kart</p>
        <h1 className="font-display mt-3 text-5xl leading-none text-bone md:text-7xl">
          {courses.length} baner
        </h1>
        <p className="eyebrow mt-4 flex items-center gap-4 text-fog">
          <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-brass-light" />Vurdert</span>
          <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-brass" />Kartlagt</span>
        </p>
      </div>
    </section>
  );
}
