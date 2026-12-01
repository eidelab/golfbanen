import Link from "next/link";

export function Footer() {
  return (
    <footer className="hairline mt-32 border-t">
      <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-6 px-6 py-16 md:px-10">
        <div className="col-span-12 md:col-span-5">
          <p className="font-display text-4xl text-bone md:text-5xl">
            Golfbanen<span className="text-brass">.no</span>
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-bone/60">
            En uavhengig, redaksjonell oversikt over golfbanene i Norge — fra parkbanene rundt Oslo til links under midnattssolen.
          </p>
        </div>
        <nav className="col-span-6 flex flex-col gap-3 text-sm text-bone/70 md:col-span-2" aria-label="Bunnmeny">
          <span className="eyebrow mb-2 text-fog">Utforsk</span>
          <Link href="/baner" className="hover:text-bone">Alle baner</Link>
          <Link href="/kart" className="hover:text-bone">Kart</Link>
          <Link href="/regioner" className="hover:text-bone">Regioner</Link>
        </nav>
        <nav className="col-span-6 flex flex-col gap-3 text-sm text-bone/70 md:col-span-2" aria-label="Om">
          <span className="eyebrow mb-2 text-fog">Om</span>
          <Link href="/om-ratingene" className="hover:text-bone">Slik vurderer vi</Link>
        </nav>
        <div className="col-span-12 text-xs leading-relaxed text-fog md:col-span-3">
          <span className="eyebrow mb-3 block text-fog">Kilder</span>
          Baneomriss og hulldata © OpenStreetMap-bidragsytere (ODbL). Vurderinger er redaksjonelle anslag.
        </div>
      </div>
      <div className="hairline border-t">
        <div className="eyebrow mx-auto flex max-w-[1440px] justify-between px-6 py-6 text-fog md:px-10">
          <span>© {new Date().getFullYear()} Golfbanen.no</span>
          <span>Norge · 58°–71° N</span>
        </div>
      </div>
    </footer>
  );
}
