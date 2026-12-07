# Golfbanen

**Every golf course in Norway, from the air.**
An editorial guide to all 127 courses, from Østfold to Finnmark, with course maps from open data, difficulty and ratings.

**Live:** https://golfbanen.vercel.app · **Case study:** https://jonaseide.com/case/golfbanen/

## What it does
- Opens on an aerial view of a links course in Lofoten, with three numbers that say how big the guide is.
- Every course card shows the **shape of the course**, drawn from map data, next to its rating.
- Each course page has a full course plan, facts and an editorial verdict.

## How it is built
- Next.js (App Router, statically generated) and Tailwind 4. Every page is built ahead of time, so it loads instantly on a phone on the first tee.
- Course data comes from OpenStreetMap via Overpass: name, location, area, holes, par, length, bunkers and water. The full geometry is turned into SVG paths, with a simpler version for cards.
- Holes, par and length are only shown when the map data is complete. Otherwise the page says “—” instead of guessing. Editorial facts override map data where they are better.
- Ratings and texts live in one file, `data/editorial.json`, so the guide can have opinions.
- Aerial stills and loops are registered per course in `data/media.json` (see `docs/media-pipeline.md`).

## Run it
The folder name contains a colon, which breaks `PATH` for npm scripts, so the scripts call Next directly.
```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```
Update the map data: put fresh Overpass exports (`courses.json`, `features.json`) in `.osm-raw/` and run `npm run data`.

| File | Contents |
| --- | --- |
| `data/courses.base.json` | Courses from OpenStreetMap |
| `data/geometry/<slug>.json` | Full course geometry for the course page |
| `data/geometry-cards.json` | Simplified geometry for cards |
| `data/places.json` | Municipality and county (Nominatim) |
| `data/editorial.json` | Ratings and texts |
| `data/media.json` | Aerial media per course |

---
A project by [Jonas Eide](https://jonaseide.com). Map data © OpenStreetMap contributors (ODbL). Map tiles: OpenFreeMap. Notes in Norwegian: [`README.no.md`](README.no.md).
