# Golfbanen.no

Redaksjonell oversikt over golfbanene i Norge. Next.js 16 (App Router, statisk generert) + Tailwind 4.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

> Mappenavnet inneholder «:», som bryter `PATH` for npm-scripts. Derfor kaller scriptene `node node_modules/next/dist/bin/next` direkte.

## Data

| Fil | Innhold |
| --- | --- |
| `data/courses.base.json` | Baner fra OpenStreetMap: navn, koordinater, areal, kartlagte hull/par/lengde, bunkere, vann |
| `data/geometry/<slug>.json` | Full banegeometri (SVG-stier) for banesiden |
| `data/geometry-cards.json` | Forenklet geometri for kort og lister |
| `data/places.json` | Kommune og fylke (Nominatim) |
| `data/editorial.json` | **Redaksjonelle vurderinger og tekster — rediger denne** |
| `data/media.json` | Aerial-bilder/video per bane (se `docs/media-pipeline.md`) |

Oppdatere kartdata: legg ferske Overpass-eksporter (`courses.json`, `features.json`) i `.osm-raw/` og kjør `npm run data`.

Hull, par og lengde vises kun når OSM-dataene er komplette (9/18/27/36 hull); ellers «—». Fakta i `editorial.json → facts` overstyrer kartdata.

## Design

- Fonter: Zodiak (display) og Switzer (tekst), Fontshare / ITF Free Font License, selvhostet i `src/fonts/`.
- Farger og utilities i `src/app/globals.css`.

Kartdata © OpenStreetMap-bidragsytere (ODbL). Kartfliser: OpenFreeMap.
