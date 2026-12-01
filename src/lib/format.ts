export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .replace(/å/g, "a")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const nf = new Intl.NumberFormat("nb-NO");
export const fmtNum = (n: number | null | undefined) => (n == null ? "—" : nf.format(n));
export const fmtRating = (n: number | null | undefined) =>
  n == null ? "—" : n.toLocaleString("nb-NO", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const TYPE_LABEL: Record<string, string> = {
  park: "Parkbane",
  skog: "Skogsbane",
  links: "Links",
  kyst: "Kystbane",
  fjell: "Fjellbane",
};

export const RATING_LABEL: Record<string, string> = {
  difficulty: "Vanskelighet",
  quality: "Banekvalitet",
  condition: "Vedlikehold",
  scenery: "Natur & omgivelser",
  value: "Verdi for pengene",
  overall: "Samlet",
};

/** "Kommune · Fylke", without repeating when they are the same (Oslo). */
export function placeLabel(c: { municipality: string | null; county: string | null }, sep = " · ") {
  return [...new Set([c.municipality, c.county].filter(Boolean))].join(sep);
}
