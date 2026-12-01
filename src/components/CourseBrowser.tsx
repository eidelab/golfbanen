"use client";
import { placeLabel } from "@/lib/format";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Course, CourseGeometry } from "@/lib/types";
import { fmtNum, fmtRating, TYPE_LABEL } from "@/lib/format";
import { CourseCard } from "./CourseCard";

type Sort = "rating" | "name" | "difficulty" | "length";
const LANDSDELER = ["Østlandet", "Sørlandet", "Vestlandet", "Midt-Norge", "Nord-Norge"];
const TYPES = ["park", "skog", "links", "kyst", "fjell"] as const;

type State = { q: string; landsdel: string; type: string; holes: string; sort: Sort; view: "grid" | "list" };
const DEFAULT: State = { q: "", landsdel: "", type: "", holes: "", sort: "rating", view: "grid" };

export function CourseBrowser({ courses, geometries }: { courses: Course[]; geometries: Record<string, CourseGeometry | null> }) {
  const [s, setS] = useState<State>(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setS({
      q: p.get("q") ?? "",
      landsdel: p.get("landsdel") ?? "",
      type: p.get("type") ?? "",
      holes: p.get("hull") ?? "",
      sort: (p.get("sort") as Sort) ?? "rating",
      view: p.get("visning") === "liste" ? "list" : "grid",
    });
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (s.q) p.set("q", s.q);
    if (s.landsdel) p.set("landsdel", s.landsdel);
    if (s.type) p.set("type", s.type);
    if (s.holes) p.set("hull", s.holes);
    if (s.sort !== "rating") p.set("sort", s.sort);
    if (s.view === "list") p.set("visning", "liste");
    const qs = p.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [s, ready]);

  const set = (k: keyof State, v: string) => setS((o) => ({ ...o, [k]: v }));

  const list = useMemo(() => {
    const q = s.q.trim().toLowerCase();
    const out = courses.filter((c) => {
      if (q && !`${c.name} ${c.municipality ?? ""} ${c.county ?? ""}`.toLowerCase().includes(q)) return false;
      if (s.landsdel && c.landsdel !== s.landsdel) return false;
      if (s.type && c.type !== s.type) return false;
      if (s.holes === "9" && c.holes !== 9) return false;
      if (s.holes === "18" && !(c.holes && c.holes >= 18)) return false;
      return true;
    });
    const by = {
      rating: (a: Course, b: Course) =>
        (b.ratings?.overall ?? -1) - (a.ratings?.overall ?? -1) || (b.difficultyIndex ?? -1) - (a.difficultyIndex ?? -1) || a.name.localeCompare(b.name, "nb"),
      name: (a: Course, b: Course) => a.name.localeCompare(b.name, "nb"),
      difficulty: (a: Course, b: Course) => (b.difficultyIndex ?? -1) - (a.difficultyIndex ?? -1),
      length: (a: Course, b: Course) => (b.lengthMeters ?? -1) - (a.lengthMeters ?? -1),
    }[s.sort];
    return out.sort(by);
  }, [courses, s]);

  const chip = (active: boolean) =>
    `eyebrow whitespace-nowrap border px-3 py-2 transition-colors ${active ? "border-brass text-brass" : "hairline text-bone/60 hover:text-bone"}`;

  return (
    <div>
      <div className="hairline sticky top-16 z-30 -mx-6 border-y bg-ink/95 px-6 py-4 md:top-20 md:-mx-10 md:px-10">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <label className="flex min-w-[16rem] flex-1 items-center gap-3">
            <span className="eyebrow text-fog">Søk</span>
            <input
              value={s.q}
              onChange={(e) => set("q", e.target.value)}
              placeholder="Bane, kommune eller fylke"
              className="font-display w-full max-w-md border-b border-bone/20 bg-transparent py-1 text-xl text-bone placeholder:text-bone/30 focus:border-brass focus:outline-none"
            />
          </label>
          <div className="flex items-center gap-3 overflow-x-auto pb-1 lg:pb-0">
            <select value={s.landsdel} onChange={(e) => set("landsdel", e.target.value)} className={`${chip(!!s.landsdel)} bg-ink`} aria-label="Landsdel">
              <option value="">Hele landet</option>
              {LANDSDELER.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
            <select value={s.type} onChange={(e) => set("type", e.target.value)} className={`${chip(!!s.type)} bg-ink`} aria-label="Banetype">
              <option value="">Alle typer</option>
              {TYPES.map((t) => (
                <option key={t} value={t}>{TYPE_LABEL[t]}</option>
              ))}
            </select>
            {["9", "18"].map((h) => (
              <button key={h} onClick={() => set("holes", s.holes === h ? "" : h)} className={chip(s.holes === h)} aria-pressed={s.holes === h}>
                {h === "18" ? "18+ hull" : "9 hull"}
              </button>
            ))}
            <select value={s.sort} onChange={(e) => set("sort", e.target.value)} className={`${chip(false)} bg-ink`} aria-label="Sorter">
              <option value="rating">Sorter: Rating</option>
              <option value="difficulty">Sorter: Vanskeligst</option>
              <option value="length">Sorter: Lengst</option>
              <option value="name">Sorter: A–Å</option>
            </select>
            <div className="hairline flex border">
              {(["grid", "list"] as const).map((v) => (
                <button key={v} onClick={() => set("view", v)} className={`eyebrow px-3 py-2 ${s.view === v ? "bg-bone text-ink" : "text-bone/60"}`} aria-pressed={s.view === v}>
                  {v === "grid" ? "Rutenett" : "Liste"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="eyebrow tnum mt-8 text-fog">
        {list.length} {list.length === 1 ? "bane" : "baner"}
      </p>

      {list.length === 0 && (
        <div className="py-24 text-center">
          <p className="font-display text-3xl text-bone">Ingen baner matcher.</p>
          <button onClick={() => setS(DEFAULT)} className="eyebrow mt-6 text-brass">Nullstill filter</button>
        </div>
      )}

      {s.view === "grid" ? (
        <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((c) => (
            <li key={c.slug}>
              <CourseCard course={c} geometry={geometries[c.slug] ?? null} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="tnum w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="hairline eyebrow border-b text-fog">
                <th className="py-3 pr-4 font-medium">Bane</th>
                <th className="py-3 pr-4 font-medium">Sted</th>
                <th className="py-3 pr-4 font-medium">Type</th>
                <th className="py-3 pr-4 text-right font-medium">Hull</th>
                <th className="py-3 pr-4 text-right font-medium">Par</th>
                <th className="py-3 pr-4 text-right font-medium">Lengde</th>
                <th className="py-3 pr-4 text-right font-medium">Vanskelighet</th>
                <th className="py-3 text-right font-medium">Rating</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.slug} className="hairline group border-b">
                  <td className="py-4 pr-4">
                    <Link href={`/baner/${c.slug}`} className="font-display text-lg text-bone group-hover:text-brass-light">{c.name}</Link>
                  </td>
                  <td className="py-4 pr-4 text-bone/60">{placeLabel(c, ", ")}</td>
                  <td className="py-4 pr-4 text-bone/60">{c.type ? TYPE_LABEL[c.type] : "—"}</td>
                  <td className="py-4 pr-4 text-right">{fmtNum(c.holes)}</td>
                  <td className="py-4 pr-4 text-right">{fmtNum(c.par)}</td>
                  <td className="py-4 pr-4 text-right">{c.lengthMeters ? `${fmtNum(c.lengthMeters)} m` : "—"}</td>
                  <td className="py-4 pr-4 text-right">{fmtRating(c.difficultyIndex)}</td>
                  <td className="font-display py-4 text-right text-lg text-brass-light">{fmtRating(c.ratings?.overall)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
