import type { Metadata } from "next";
import { Suspense } from "react";
import { getCardGeometry, getCourses } from "@/lib/courses";
import { CourseBrowser } from "@/components/CourseBrowser";

export const metadata: Metadata = {
  title: "Alle golfbaner i Norge",
  description: "Filtrer og sammenlign golfbanene i Norge etter landsdel, type, antall hull, vanskelighet og rating.",
};

export default function BanerPage() {
  const courses = getCourses();
  const geometries = Object.fromEntries(courses.map((c) => [c.slug, getCardGeometry(c.slug)]));
  return (
    <div className="mx-auto max-w-[1440px] px-6 pt-32 md:px-10 md:pt-44">
      <p className="eyebrow text-brass">Register</p>
      <h1 className="font-display mt-4 text-6xl leading-[0.95] text-bone md:text-8xl">Alle baner</h1>
      <p className="mt-6 max-w-xl text-bone/60">
        {courses.length} golfanlegg fra Østfold til Finnmark. Hver bane er tegnet fra kartdata; de mest kjente er vurdert av redaksjonen.
      </p>
      <div className="mt-14">
        <Suspense>
          <CourseBrowser courses={courses} geometries={geometries} />
        </Suspense>
      </div>
    </div>
  );
}
