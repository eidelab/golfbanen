import type { Metadata } from "next";
import { RATING_WEIGHTS } from "@/lib/courses";
import { RATING_LABEL } from "@/lib/format";
import { RatingScale } from "@/components/RatingScale";

export const metadata: Metadata = { title: "Slik vurderer vi banene" };

const DESC: Record<string, string> = {
  quality: "Arkitektur, variasjon og hvor godt hullene henger sammen. Belønner baner som gir deg noe å tenke på fra hver tee.",
  scenery: "Landskap, utsikt og ro. Fjord, fjell, skog og hav — det som gjør en runde i Norge til noe annet enn golf andre steder.",
  condition: "Greener, fairwayer og bunkere gjennom sesongen. Vurderes ut fra flere besøk der det er mulig.",
  value: "Hva du får for greenfee eller medlemskap, sett opp mot banens nivå.",
  difficulty: "Hvor mye banen krever av spillet ditt: lengde, hindre, smale korridorer, greenfall og vind.",
};

export default function OmRatingene() {
  const entries = Object.entries(RATING_WEIGHTS) as [keyof typeof RATING_WEIGHTS, number][];
  return (
    <div className="mx-auto max-w-[1440px] px-6 pt-32 md:px-10 md:pt-44">
      <p className="eyebrow text-brass">Metode</p>
      <h1 className="font-display mt-4 max-w-[14ch] text-6xl leading-[0.95] text-bone md:text-8xl">Slik vurderer vi</h1>
      <p className="font-display mt-10 max-w-3xl text-2xl leading-snug text-bone/80 md:text-3xl">
        Hver bane får en karakter fra 1 til 10 i fem kategorier. Den samlede vurderingen er et vektet snitt — vanskelighet teller lite, fordi en krevende bane ikke nødvendigvis er en bedre bane.
      </p>

      <section className="hairline mt-20 border-t">
        {entries.map(([k, w], i) => (
          <div key={k} className="hairline grid grid-cols-12 gap-6 border-b py-10">
            <span className="eyebrow tnum col-span-2 text-brass md:col-span-1">0{i + 1}</span>
            <h2 className="font-display col-span-10 text-3xl text-bone md:col-span-4 md:text-4xl">{RATING_LABEL[k]}</h2>
            <p className="col-span-12 text-bone/70 md:col-span-5">{DESC[k]}</p>
            <p className="font-display tnum col-span-12 text-3xl text-brass-light md:col-span-2 md:text-right">{Math.round(w * 100)}%</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-12 gap-6 pt-24">
        <div className="col-span-12 md:col-span-5">
          <p className="eyebrow text-fog">Skalaen</p>
          <div className="mt-8 flex flex-col gap-5">
            <RatingScale label="9–10 · Verdensklasse" value={9.5} size="sm" />
            <RatingScale label="8 · Fremragende" value={8} size="sm" />
            <RatingScale label="7 · Meget god" value={7} size="sm" />
            <RatingScale label="5–6 · God" value={5.5} size="sm" />
            <RatingScale label="1–4 · Enkel" value={3} size="sm" />
          </div>
        </div>
        <div className="col-span-12 space-y-10 text-bone/70 md:col-span-6 md:col-start-7">
          <div>
            <h3 className="eyebrow text-brass">Redaksjonell vurdering</h3>
            <p className="mt-3">Baner merket «Redaksjonell» er vurdert av redaksjonen i alle fem kategorier. Vurderingene er skjønn, ikke fasit, og oppdateres når vi får ny kunnskap om banen.</p>
          </div>
          <div>
            <h3 className="eyebrow text-brass">Beregnet vanskelighetsindeks</h3>
            <p className="mt-3">For baner vi ikke har vurdert ennå, beregner vi en vanskelighetsindeks fra åpne kartdata: gjennomsnittlig hullengde, antall bunkere og antall vannhindre per hull. Indeksen er et grovt anslag og tar ikke hensyn til terreng, vind eller greenfall.</p>
          </div>
          <div>
            <h3 className="eyebrow text-brass">Kartdata</h3>
            <p className="mt-3">Baneomriss, fairwayer, greener og bunkere er hentet fra OpenStreetMap. Hull, par og lengde vises bare når kartdataene er komplette; ellers står det «—». Lengder er målt langs spillelinjen og er omtrentlige.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
