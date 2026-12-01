import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCardGeometry, getCounties, getCourses, toMapCourses } from "@/lib/courses";
import { CourseCard } from "@/components/CourseCard";
import { CourseMap } from "@/components/CourseMap";

export function generateStaticParams() {
  return getCounties().map((c) => ({ region: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ region: string }> }): Promise<Metadata> {
  const { region } = await params;
  const c = getCounties().find((x) => x.slug === region);
  return { title: c ? `Golfbaner i ${c.name}` : "Region" };
}

export default async function RegionPage({ params }: { params: Promise<{ region: string }> }) {
  const { region } = await params;
  const county = getCounties().find((c) => c.slug === region);
  if (!county) notFound();
  const courses = getCourses()
    .filter((c) => c.countySlug === region)
    .sort((a, b) => (b.ratings?.overall ?? -1) - (a.ratings?.overall ?? -1) || a.name.localeCompare(b.name, "nb"));
  const lat = courses.reduce((s, c) => s + c.lat, 0) / courses.length;
  const lng = courses.reduce((s, c) => s + c.lng, 0) / courses.length;
  return (
    <div className="mx-auto max-w-[1440px] px-6 pt-32 md:px-10 md:pt-44">
      <p className="eyebrow text-brass">{county.landsdel}</p>
      <h1 className="font-display mt-4 text-6xl leading-[0.95] text-bone md:text-8xl">{county.name}</h1>
      <p className="eyebrow tnum mt-6 text-fog">{courses.length} baner</p>
      <div className="hairline mt-14 border">
        <CourseMap courses={toMapCourses(courses)} initial={[lng, lat]} zoom={7} className="h-[50vh] min-h-[360px]" />
      </div>
      <ul className="mt-16 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {courses.map((c, i) => (
          <li key={c.slug}>
            <CourseCard course={c} geometry={getCardGeometry(c.slug)} index={i + 1} />
          </li>
        ))}
      </ul>
    </div>
  );
}
