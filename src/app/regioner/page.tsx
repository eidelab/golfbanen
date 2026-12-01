import type { Metadata } from "next";
import Link from "next/link";
import { getCounties } from "@/lib/courses";

export const metadata: Metadata = { title: "Golfbaner etter fylke" };

export default function RegionerPage() {
  const counties = getCounties();
  const groups = ["Østlandet", "Sørlandet", "Vestlandet", "Midt-Norge", "Nord-Norge"].map((l) => ({
    landsdel: l,
    counties: counties.filter((c) => c.landsdel === l),
  }));
  return (
    <div className="mx-auto max-w-[1440px] px-6 pt-32 md:px-10 md:pt-44">
      <p className="eyebrow text-brass">Regioner</p>
      <h1 className="font-display mt-4 text-6xl leading-[0.95] text-bone md:text-8xl">Etter fylke</h1>
      <div className="mt-20 flex flex-col gap-20">
        {groups.map((g) => (
          <section key={g.landsdel} className="hairline grid grid-cols-12 gap-6 border-t pt-6">
            <h2 className="eyebrow col-span-12 text-fog md:col-span-3">{g.landsdel}</h2>
            <ul className="col-span-12 md:col-span-9">
              {g.counties.map((c) => (
                <li key={c.slug} className="hairline border-b first:-mt-6">
                  <Link href={`/regioner/${c.slug}`} className="group flex items-baseline justify-between py-6">
                    <span className="font-display text-4xl text-bone transition-all duration-500 group-hover:translate-x-3 group-hover:text-brass-light md:text-6xl">{c.name}</span>
                    <span className="eyebrow tnum text-fog">{c.count} baner</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
