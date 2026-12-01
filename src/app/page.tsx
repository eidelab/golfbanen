import Link from "next/link";
import { getCardGeometry, getCounties, getCourses, getGeometry, toMapCourses } from "@/lib/courses";
import { fmtRating } from "@/lib/format";
import { CourseCard } from "@/components/CourseCard";
import { CoursePlan } from "@/components/CoursePlan";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { CourseMap } from "@/components/CourseMap";
import { CourseMedia } from "@/components/CourseMedia";

const HERO_SLUG = "lofoten-golf-links";

export default function Home() {
  const courses = getCourses();
  const hero = courses.find((c) => c.slug === HERO_SLUG)!;
  const heroGeo = getGeometry(HERO_SLUG);
  const featured = courses.filter((c) => c.featured).sort((a, b) => (b.ratings?.overall ?? 0) - (a.ratings?.overall ?? 0));
  const rated = courses.filter((c) => c.ratings);
  const top = [...rated].sort((a, b) => b.ratings!.overall - a.ratings!.overall).slice(0, 6);
  const hardest = [...courses].filter((c) => c.difficultyIndex != null && (c.holes ?? 0) >= 18).sort((a, b) => b.difficultyIndex! - a.difficultyIndex!).slice(0, 6);
  const scenic = [...rated].sort((a, b) => b.ratings!.scenery - a.ratings!.scenery).slice(0, 6);
  const counties = getCounties();
  const landsdeler = Object.entries(
    courses.reduce<Record<string, number>>((acc, c) => {
      if (c.landsdel) acc[c.landsdel] = (acc[c.landsdel] ?? 0) + 1;
      return acc;
    }, {}),
  );
  const order = ["Østlandet", "Sørlandet", "Vestlandet", "Midt-Norge", "Nord-Norge"];
  landsdeler.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));

  return (
    <>
      {/* Hero */}
      <section className="grain relative min-h-[100svh] overflow-hidden">
        {hero.media.video || hero.media.poster ? (
          <>
            <div className="absolute inset-0">
              <CourseMedia course={hero} geometry={heroGeo} variant="hero" priority />
            </div>
            {/* Calm, directional shading: dark where text sits, open elsewhere */}
            <div className="pointer-events-none absolute inset-0 bg-ink/20" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(14,20,17,0.88)_0%,rgba(14,20,17,0.62)_32%,rgba(14,20,17,0.15)_62%,transparent_80%)]" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-ink/70 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink to-transparent" />
          </>
        ) : (
          <>
            <div className="absolute inset-y-0 right-0 w-full opacity-60 md:w-[62%] md:opacity-100">
              <CoursePlan geometry={heroGeo} variant="hero" animate className="h-full w-full p-[8%] md:p-[6%]" title={hero.name} />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-transparent md:via-ink/40" />
          </>
        )}
        <div className="relative mx-auto flex min-h-[100svh] max-w-[1440px] flex-col px-6 md:px-10">
          <div className="flex flex-1 flex-col justify-end pb-16 pt-32 md:pb-24">
            <p className="eyebrow text-bone/60">Golfbanen.no — Norge</p>
            <h1 className="font-display mt-5 max-w-[16ch] text-[2.75rem] leading-[1.02] text-bone sm:text-6xl md:text-[5.25rem] md:leading-[0.98]">
              Norges golfbaner, samlet og vurdert.
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-bone/70 md:text-lg">
              {courses.length} baner fra Østfold til Finnmark — med banekart, vanskelighetsgrad og redaksjonelle vurderinger.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                href="/baner"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-bone px-6 text-sm font-medium text-ink transition-colors hover:bg-paper"
              >
                Utforsk banene <span aria-hidden>→</span>
              </Link>
              <Link
                href="/kart"
                className="inline-flex h-12 items-center rounded-full border border-bone/25 bg-ink/30 px-6 text-sm font-medium text-bone backdrop-blur-sm transition-colors hover:border-bone/60"
              >
                Åpne kartet
              </Link>
            </div>
          </div>

          <div className="hairline grid grid-cols-3 gap-6 border-t py-6 md:grid-cols-12 md:py-8">
            <Stat label="Baner" value={courses.length} />
            <Stat label="Fylker" value={counties.length} />
            <Stat label="Kartlagte hull" value={courses.reduce((s, c) => s + c.mappedHoles, 0).toLocaleString("nb-NO")} />
            <Link
              href={`/baner/${hero.slug}`}
              className="group col-span-3 flex items-end justify-between gap-4 md:col-span-4 md:col-start-9 md:flex-col md:items-end md:justify-end md:text-right"
            >
              <span className="eyebrow text-bone/50">I bildet</span>
              <span className="text-sm font-medium text-bone transition-colors group-hover:text-bone/60">
                {hero.name} <span aria-hidden className="text-bone/50">↗</span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        {/* Featured */}
        <section className="pt-28 md:pt-40">
          <SectionHeading index="01" eyebrow="Utvalgt" title={<>Banene som definerer <span className="text-bone/45">norsk golf</span></>} aside="Redaksjonens utvalg — fra skogsbanene på Østlandet til links i nord." />
          <ul className="mt-14 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((c, i) => (
              <Reveal as="li" key={c.slug} delay={(i % 4) * 90}>
                <CourseCard course={c} geometry={getCardGeometry(c.slug)} index={i + 1} />
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Lists */}
        <section className="pt-28 md:pt-40">
          <SectionHeading index="02" eyebrow="Topplister" title="Rangert" aside={<Link href="/om-ratingene" className="border-b border-bone/40 pb-0.5 hover:text-bone">Slik vurderer vi →</Link>} />
          <div className="mt-14 grid grid-cols-1 gap-14 md:grid-cols-3 md:gap-8">
            <RankList title="Høyest rangert" items={top.map((c) => ({ slug: c.slug, name: c.name, place: c.county, value: c.ratings!.overall }))} />
            <RankList title="Mest krevende" note="18+ hull" items={hardest.map((c) => ({ slug: c.slug, name: c.name, place: c.county, value: c.difficultyIndex! }))} />
            <RankList title="Vakreste omgivelser" items={scenic.map((c) => ({ slug: c.slug, name: c.name, place: c.county, value: c.ratings!.scenery }))} />
          </div>
        </section>

        {/* Map teaser */}
        <section className="pt-28 md:pt-40">
          <SectionHeading index="03" eyebrow="Kart" title="Fra Mandal til Nordkapp" aside={<Link href="/kart" className="border-b border-bone/40 pb-0.5 hover:text-bone">Åpne fullskjermskart →</Link>} />
          <Reveal className="hairline mt-14 border">
            <CourseMap courses={toMapCourses()} className="h-[70vh] min-h-[480px]" />
          </Reveal>
        </section>

        {/* Regions */}
        <section className="pt-28 md:pt-40">
          <SectionHeading index="04" eyebrow="Regioner" title="Etter landsdel" />
          <ul className="mt-10">
            {landsdeler.map(([name, n]) => (
              <li key={name} className="hairline border-b">
                <Link href={`/baner?landsdel=${encodeURIComponent(name)}`} className="group flex items-baseline justify-between py-6 md:py-8">
                  <span className="font-display text-4xl text-bone transition-all duration-500 group-hover:translate-x-3 group-hover:text-bone/60 md:text-7xl">{name}</span>
                  <span className="eyebrow tnum text-fog">{n} baner</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="md:col-span-2">
      <p className="eyebrow text-bone/50">{label}</p>
      <p className="font-display tnum mt-2 text-2xl text-bone md:text-[1.75rem]">{value}</p>
    </div>
  );
}

function RankList({ title, note, items }: { title: string; note?: string; items: { slug: string; name: string; place: string | null; value: number }[] }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h3 className="eyebrow text-fog">{title}</h3>
        {note && <span className="eyebrow text-fog">{note}</span>}
      </div>
      <ol className="mt-6">
        {items.map((it, i) => (
          <li key={it.slug} className="hairline border-t">
            <Link href={`/baner/${it.slug}`} className="group flex items-baseline gap-4 py-4">
              <span className="tnum w-5 text-xs text-fog">{i + 1}</span>
              <span className="flex-1">
                <span className="font-display block text-xl leading-tight text-bone group-hover:text-bone/60">{it.name}</span>
                <span className="text-xs text-fog">{it.place}</span>
              </span>
              <span className="font-display tnum text-xl text-bone">{fmtRating(it.value)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
