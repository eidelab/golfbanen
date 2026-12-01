import type { Metadata } from "next";
import { placeLabel } from "@/lib/format";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCardGeometry, getCourse, getCourses, getGeometry, getNearby, toMapCourses } from "@/lib/courses";
import { fmtNum, fmtRating, RATING_LABEL, TYPE_LABEL } from "@/lib/format";
import type { RatingKey } from "@/lib/types";
import { CourseMedia } from "@/components/CourseMedia";
import { CoursePlan } from "@/components/CoursePlan";
import { StatStrip } from "@/components/StatStrip";
import { RatingScale } from "@/components/RatingScale";
import { Score } from "@/components/Score";
import { CourseCard } from "@/components/CourseCard";
import { CourseMap } from "@/components/CourseMap";
import { Reveal } from "@/components/Reveal";

export function generateStaticParams() {
  return getCourses().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCourse((await params).slug);
  if (!c) return {};
  const place = placeLabel(c, ", ");
  return {
    title: `${c.name}${place ? ` — ${place}` : ""}`,
    description: c.text ?? `${c.name} i ${place || "Norge"}: banekart, vanskelighetsgrad og fakta.`,
    openGraph: { images: c.media.poster ? [c.media.poster] : undefined },
  };
}

const KEYS: RatingKey[] = ["quality", "scenery", "condition", "value", "difficulty"];

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCourse(slug);
  if (!c) notFound();
  const geo = getGeometry(slug);
  const nearby = getNearby(c, 4);
  const place = placeLabel(c, " · ");
  const lengthNote = c.lengthMeters ? "ca., målt fra kartdata" : undefined;

  return (
    <article>
      {/* Hero */}
      <header className="relative h-[92svh] min-h-[560px] overflow-hidden">
        <div className="absolute inset-0">
          <CourseMedia course={c} geometry={geo} variant="hero" priority />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-ink/50" />
        <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-end px-6 pb-12 md:px-10 md:pb-16">
          <nav className="eyebrow mb-auto pt-28 text-fog md:pt-32" aria-label="Brødsmuler">
            <Link href="/baner" className="hover:text-bone">Baner</Link>
            {c.county && c.countySlug && (
              <>
                <span className="mx-3">/</span>
                <Link href={`/regioner/${c.countySlug}`} className="hover:text-bone">{c.county}</Link>
              </>
            )}
          </nav>
          <p className="eyebrow text-brass">{place || "Norge"}</p>
          <h1 className="font-display mt-4 max-w-[16ch] text-6xl leading-[0.92] text-bone md:text-[8vw]">{c.name}</h1>
          <div className="mt-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            {c.tagline ? <p className="font-display max-w-lg text-2xl italic text-bone/80 md:text-3xl">{c.tagline}</p> : <span />}
            <p className="tnum text-xs text-fog">
              {c.lat.toFixed(4).replace(".", ",")}° N · {c.lng.toFixed(4).replace(".", ",")}° Ø
              {c.media.source === "placeholder" && <span className="ml-3 text-bone/40">Banekart fra OpenStreetMap</span>}
              {c.media.source === "higgsfield" && <span className="ml-3 text-bone/40">Illustrasjon generert fra banekartet</span>}
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <StatStrip
          items={[
            { label: "Hull", value: fmtNum(c.holes) },
            { label: "Par", value: fmtNum(c.par) },
            { label: "Lengde", value: c.lengthMeters ? `${fmtNum(c.lengthMeters)} m` : "—", note: lengthNote },
            { label: "Vanskelighet", value: fmtRating(c.difficultyIndex), note: c.ratingStatus === "beregnet" ? "beregnet indeks" : undefined },
            { label: "Rating", value: <span className="text-brass-light">{fmtRating(c.ratings?.overall)}</span> },
            { label: "Areal", value: `${fmtNum(Math.round(c.areaHa))} ha` },
          ]}
        />

        {/* Review + ratings */}
        <section className="grid grid-cols-12 gap-6 pt-20 md:gap-10 md:pt-28">
          <div className="col-span-12 md:col-span-7">
            <p className="eyebrow text-fog">№ 01 · Om banen</p>
            {c.text ? (
              <p className="font-display mt-6 text-3xl leading-[1.25] text-bone md:text-[2.6rem]">
                <span className="float-left mr-3 mt-1 text-7xl leading-[0.8] text-brass md:text-8xl">{c.text[0]}</span>
                {c.text.slice(1)}
              </p>
            ) : (
              <div className="mt-6">
                <p className="font-display text-3xl leading-tight text-bone/80 md:text-4xl">
                  {c.name} er ennå ikke vurdert av redaksjonen.
                </p>
                <p className="mt-6 max-w-lg text-bone/60">
                  Banekartet og vanskelighetsindeksen er hentet fra åpne kartdata. Har du spilt banen? Redaksjonen utvider vurderingene fortløpende.
                </p>
              </div>
            )}
            <dl className="hairline mt-14 grid grid-cols-2 border-t text-sm">
              <Fact label="Banetype" value={c.type ? TYPE_LABEL[c.type] : null} />
              <Fact label="Kommune" value={c.municipality} />
              <Fact label="Fylke" value={c.county} />
              <Fact label="Landsdel" value={c.landsdel} />
              <Fact label="Etablert" value={c.established?.toString() ?? null} />
              <Fact label="Arkitekt" value={c.architect} />
              <Fact label="Bunkere (kartlagt)" value={c.bunkers ? String(c.bunkers) : null} />
              <Fact label="Vannhindre (kartlagt)" value={c.water ? String(c.water) : null} />
            </dl>
            {(c.website || c.phone) && (
              <div className="mt-10 flex flex-wrap gap-8">
                {c.website && (
                  <a href={c.website} target="_blank" rel="noopener noreferrer" className="eyebrow border-b border-brass pb-1 text-brass">
                    Klubbens nettside ↗
                  </a>
                )}
                {c.phone && (
                  <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="eyebrow border-b border-bone/30 pb-1 text-bone/70">
                    {c.phone}
                  </a>
                )}
              </div>
            )}
          </div>

          <aside className="col-span-12 md:col-span-4 md:col-start-9">
            <div className="hairline border p-8">
              <div className="flex items-start justify-between">
                <Score value={c.ratings?.overall ?? null} caption={c.ratings ? "Samlet vurdering" : "Ikke vurdert"} />
                <span className="eyebrow text-right text-fog">
                  {c.ratingStatus === "redaksjonell" ? "Redaksjonell" : c.ratingStatus === "beregnet" ? "Beregnet" : "—"}
                </span>
              </div>
              <div className="mt-10 flex flex-col gap-5">
                {c.ratings ? (
                  KEYS.map((k) => <RatingScale key={k} label={RATING_LABEL[k]} value={c.ratings![k]} size="sm" />)
                ) : (
                  <RatingScale label="Vanskelighet" value={c.difficultyIndex} size="sm" muted />
                )}
              </div>
              <Link href="/om-ratingene" className="eyebrow mt-10 inline-block text-fog hover:text-bone">
                Slik vurderer vi →
              </Link>
            </div>
          </aside>
        </section>

        {/* Course plan */}
        {geo && (
          <section className="pt-24 md:pt-36">
            <div className="flex items-baseline justify-between">
              <p className="eyebrow text-fog">№ 02 · Banekart</p>
              <p className="eyebrow tnum text-fog">{c.mappedHoles ? `${c.mappedHoles} kartlagte hull` : "Omriss"}</p>
            </div>
            <Reveal className="hairline mt-6 border bg-forest/40">
              <CoursePlan geometry={geo} variant="hero" className="mx-auto h-[80vh] max-h-[900px] w-full p-6 md:p-12" title={c.name} />
            </Reveal>
            <ul className="eyebrow mt-4 flex flex-wrap gap-6 text-fog">
              <Legend color="var(--color-moss)" label="Fairway" />
              <Legend color="var(--color-brass-light)" label="Green" />
              <Legend color="color-mix(in oklab, var(--color-bone) 55%, transparent)" label="Bunker" />
              <Legend color="var(--color-loch)" label="Vann" />
              <li className="flex items-center gap-2"><span className="w-6 border-t border-dashed border-bone/60" />Spillelinje</li>
            </ul>
          </section>
        )}

        {/* Location */}
        <section className="pt-24 md:pt-36">
          <p className="eyebrow text-fog">№ 03 · Beliggenhet</p>
          <div className="hairline mt-6 border">
            <CourseMap courses={toMapCourses()} initial={[c.lng, c.lat]} zoom={9.5} focusSlug={c.slug} className="h-[60vh] min-h-[420px]" />
          </div>
        </section>

        {/* Nearby */}
        <section className="pt-24 md:pt-36">
          <div className="hairline flex items-baseline justify-between border-t pt-6">
            <p className="eyebrow text-fog">№ 04 · I nærheten</p>
          </div>
          <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {nearby.map(({ course, km }) => (
              <li key={course.slug}>
                <CourseCard course={course} geometry={getCardGeometry(course.slug)} />
                <p className="eyebrow tnum mt-3 text-brass">{Math.round(km)} km unna</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="hairline border-b py-4 pr-4">
      <dt className="eyebrow text-fog">{label}</dt>
      <dd className="mt-1 text-bone">{value ?? "—"}</dd>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className="h-2.5 w-2.5" style={{ background: color }} />
      {label}
    </li>
  );
}
