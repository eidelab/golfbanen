# Aerial-media per bane (Higgsfield)

Hver bane vises med denne prioriteten: **video → bilde → banekart** (tegnet fra OpenStreetMap).
Så lenge det ikke finnes media, er banekartet plassholderen. Det krever ingen kodeendring å legge til media.

## Kontrakten

1. Legg filene i `public/media/<slug>/`:
   - `poster.jpg` — 2400 px bred, 16:9 eller 3:2, ca. 300–500 KB (brukes som stillbilde og videoplakat)
   - `aerial.mp4` — H.264, 1920×1080, 6–10 s sømløs loop, uten lyd, ca. 4–8 MB
2. Registrer dem i `data/media.json`:

```json
{
  "lofoten-golf-links": {
    "poster": "/media/lofoten-golf-links/poster.jpg",
    "thumb": "/media/lofoten-golf-links/thumb.jpg",
    "video": "/media/lofoten-golf-links/aerial.mp4",
    "source": "higgsfield"
  }
}
```

`slug` er den samme som i URL-en (`/baner/<slug>`). Kjør `npm run build` etterpå.

## Arbeidsflyt med Higgsfield

1. **Kildebilde.** Hent banens 2D-banekart (fra klubbens nettside / scorekort) eller et skjermbilde av banekartet på `/baner/<slug>`.
2. **Bilde → aerial still.** I Higgsfield: image-to-image med prompten under, kildebildet som referanse.
3. **Still → video.** Image-to-video med den genererte stillbildet, kamerabevegelse «slow drone push-in» eller «orbit».
4. Kjør `scripts/add-aerial.sh <slug> <video-url>`. Skriptet laster ned klippet, lager en sømløs loop (forover + baklengs), komprimerer til ~3–5 MB og registrerer videoen i `data/media.json`.
5. Lag plakat og kortbilde fra stillbildet:
   `ffmpeg -i still.png -vf scale=2400:-2 -q:v 6 public/media/<slug>/poster.jpg` og
   `ffmpeg -i still.png -vf scale=900:-2 -q:v 6 public/media/<slug>/thumb.jpg`, og legg `poster`/`thumb` inn i `data/media.json`.

### Slik ble de første fire laget (des. 2026)

- Referanse: banekartet tegnet i naturlige farger fra OSM-geometrien (1920×1080).
- Stillbilde: GPT Image 2.6, kvalitet `high`, 2K, 16:9 — ca. 2 kreditter.
- Video: Cinema Studio Video 3.0, 1080p, 6 s, uten lyd, stillbildet som `start_image` — 78 kreditter.
- Kontroller stillbildet før du lager video: modellen kan finne på å heve banen som et «kartutsnitt» over terrenget. Si eksplisitt at banen skal ligge i terrenget uten synlig omriss.

### Prompt-mal

> Photorealistic aerial drone photograph of a Norwegian golf course, {banetype: parkland / forest / links / coastal / mountain} landscape, following exactly the hole layout of the reference map. {Landskap: e.g. "surrounded by tall pine forest", "on the edge of a fjord", "beneath steep arctic peaks"}. Late evening Nordic light, low golden sun, long soft shadows, muted natural colours, deep green fairways, pale sand bunkers. Shot from 120 m altitude, 35 mm lens, high detail, no text, no people, no logos.

Video-prompt:

> Slow, steady cinematic drone push-in over the course, gentle parallax, soft wind in the trees, seamless loop, no camera shake.

## Merk

- AI-genererte aerials er illustrasjoner, ikke fotografier. Vurder å merke dem («Illustrasjon») der det kan oppfattes som ekte foto.
- Bruk ekte foto (`"source": "photo"`) når klubben gir tillatelse — det vil alltid være mer troverdig.
