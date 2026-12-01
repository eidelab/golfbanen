import "server-only";
import { placeLabel } from "@/lib/format";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import base from "@data/courses.base.json";
import places from "@data/places.json";
import editorial from "@data/editorial.json";
import mediaJson from "@data/media.json";
import cardGeometries from "@data/geometry-cards.json";
import type { Course, CourseGeometry, CourseMedia, CourseType, Ratings } from "./types";
import { slugify } from "./format";

const BaseSchema = z.object({
  slug: z.string(),
  name: z.string(),
  lat: z.number(),
  lng: z.number(),
  areaHa: z.number(),
  website: z.string().nullish(),
  phone: z.string().nullish(),
  osm: z.array(z.string()),
  mapped: z.object({
    holes: z.number().nullable(),
    par: z.number().nullable(),
    lengthMeters: z.number().nullable(),
    bunkers: z.number(),
    water: z.number(),
    greens: z.number(),
  }),
});

const R = z.number().min(1).max(10);
const EditorialSchema = z.object({
  type: z.enum(["park", "skog", "links", "kyst", "fjell"]).optional(),
  featured: z.boolean().optional(),
  tagline: z.string().optional(),
  text: z.string().optional(),
  ratings: z.object({ difficulty: R, quality: R, condition: R, scenery: R, value: R }).optional(),
  facts: z
    .object({
      holes: z.number().optional(),
      par: z.number().optional(),
      lengthMeters: z.number().optional(),
      established: z.number().optional(),
      architect: z.string().optional(),
    })
    .optional(),
});

const LANDSDEL: Record<string, string> = {
  Oslo: "Østlandet",
  Akershus: "Østlandet",
  Østfold: "Østlandet",
  Buskerud: "Østlandet",
  Vestfold: "Østlandet",
  Telemark: "Østlandet",
  Innlandet: "Østlandet",
  Agder: "Sørlandet",
  Rogaland: "Vestlandet",
  Vestland: "Vestlandet",
  "Møre og Romsdal": "Vestlandet",
  Trøndelag: "Midt-Norge",
  Nordland: "Nord-Norge",
  Troms: "Nord-Norge",
  Finnmark: "Nord-Norge",
};

const OFFICIAL_HOLE_COUNTS = new Set([9, 18, 27, 36]);

export const RATING_WEIGHTS = { quality: 0.35, scenery: 0.25, condition: 0.2, value: 0.1, difficulty: 0.1 };

function overall(r: Omit<Ratings, "overall">): number {
  const v =
    r.quality * RATING_WEIGHTS.quality +
    r.scenery * RATING_WEIGHTS.scenery +
    r.condition * RATING_WEIGHTS.condition +
    r.value * RATING_WEIGHTS.value +
    r.difficulty * RATING_WEIGHTS.difficulty;
  return Math.round(v * 10) / 10;
}

/** Difficulty index 1–10 derived from mapped hole length, bunkers and water per hole. */
function difficultyIndex(m: z.infer<typeof BaseSchema>["mapped"]): number | null {
  if (!m.holes || m.holes < 6 || !m.lengthMeters) return null;
  const perHole = m.lengthMeters / m.holes;
  const bunkers = Math.min(1.5, (m.bunkers / m.holes) * 0.3);
  const water = Math.min(1.2, (m.water / m.holes) * 2);
  const v = 1 + (perHole - 180) / 45 + bunkers + water;
  return Math.round(Math.min(10, Math.max(1, v)) * 10) / 10;
}

function cleanCounty(c: string | null | undefined): string | null {
  if (!c) return null;
  return c.replace(/ fylke$/i, "").trim();
}

let cache: Course[] | null = null;

export function getCourses(): Course[] {
  if (cache) return cache;
  const ed = (editorial as { courses: Record<string, unknown> }).courses;
  const pl = places as Record<string, { municipality?: string | null; county?: string | null }>;
  const md = mediaJson as Record<string, CourseMedia>;

  cache = z
    .array(BaseSchema)
    .parse(base)
    .map((b): Course => {
      const e = ed[b.slug] ? EditorialSchema.parse(ed[b.slug]) : undefined;
      const f = e?.facts ?? {};
      const p = pl[b.slug] ?? {};
      const county = cleanCounty(p.county);
      const complete = b.mapped.holes != null && OFFICIAL_HOLE_COUNTS.has(b.mapped.holes);
      const holes = f.holes ?? (complete ? b.mapped.holes : null);
      const par = f.par ?? (complete ? b.mapped.par : null);
      const lengthMeters = f.lengthMeters ?? (complete ? b.mapped.lengthMeters : null);
      const ratings = e?.ratings ? { ...e.ratings, overall: overall(e.ratings) } : null;
      const di = difficultyIndex(b.mapped);
      return {
        slug: b.slug,
        name: b.name,
        lat: b.lat,
        lng: b.lng,
        areaHa: b.areaHa,
        website: b.website ?? null,
        phone: b.phone ?? null,
        municipality: p.municipality ?? null,
        county,
        countySlug: county ? slugify(county) : null,
        landsdel: county ? (LANDSDEL[county] ?? null) : null,
        holes,
        par,
        lengthMeters,
        bunkers: b.mapped.bunkers,
        water: b.mapped.water,
        mappedHoles: b.mapped.holes ?? 0,
        type: (e?.type as CourseType) ?? null,
        featured: !!e?.featured,
        tagline: e?.tagline ?? null,
        text: e?.text ?? null,
        established: f.established ?? null,
        architect: f.architect ?? null,
        ratings,
        difficultyIndex: ratings ? ratings.difficulty : di,
        ratingStatus: ratings ? "redaksjonell" : di != null ? "beregnet" : "ikke-vurdert",
        media: md[b.slug] ?? { source: "placeholder" },
        osm: b.osm,
      };
    });
  return cache;
}

export function getCourse(slug: string): Course | undefined {
  return getCourses().find((c) => c.slug === slug);
}

export function getGeometry(slug: string): CourseGeometry | null {
  const file = path.join(process.cwd(), "data", "geometry", `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** Coarse geometry for cards and lists (outline, fairways, greens, water; integer coords). */
export function getCardGeometry(slug: string): CourseGeometry | null {
  return (cardGeometries as Record<string, CourseGeometry>)[slug] ?? null;
}

export function getCounties() {
  const map = new Map<string, { name: string; slug: string; landsdel: string | null; count: number }>();
  for (const c of getCourses()) {
    if (!c.county || !c.countySlug) continue;
    const m = map.get(c.countySlug) ?? { name: c.county, slug: c.countySlug, landsdel: c.landsdel, count: 0 };
    m.count++;
    map.set(c.countySlug, m);
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function getNearby(course: Course, n = 4) {
  return getCourses()
    .filter((c) => c.slug !== course.slug)
    .map((c) => ({ course: c, km: distanceKm(course, c) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}

export function scoreForSort(c: Course) {
  return c.ratings?.overall ?? -1;
}

export function toMapCourses(list = getCourses()) {
  return list.map((c) => ({
    slug: c.slug,
    name: c.name,
    lat: c.lat,
    lng: c.lng,
    place: placeLabel(c, " · "),
    rating: c.ratings?.overall ?? null,
    difficulty: c.difficultyIndex,
    holes: c.holes,
  }));
}
