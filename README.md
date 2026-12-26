# Trip Weather Planner

![WorldWeatherWeb](https://img.shields.io/badge/WorldWeatherWeb-climate%20data-0b3d66) ![License](https://img.shields.io/badge/license-see%20LICENSE-green) ![Destinations](https://img.shields.io/badge/destinations-158-blue)

> Free travel-weather tools and climate data from [WorldWeatherWeb](https://worldweatherweb.com) · [WordPress plugin](https://wordpress.org/plugins/worldweatherweb-climate-widget/) · [Widget picker](https://worldweatherweb.com/widget/)


A static, no-build web app for honeymoon and trip planning: pick one of
**158 destinations** and a month, and get a comfort verdict, the typical
temperatures/rain/sunshine, and a packing list matched to those conditions
and your trip type (honeymoon, city break, beach, family).

Data is real climate normals compiled by [WorldWeatherWeb](https://worldweatherweb.com) from
NASA POWER climatology and Meteostat station normals, bundled in
`data.json` — no API key, no tracking, works offline once served.

## Run it

Any static file server works (the page fetches `data.json`, so open it
over HTTP rather than `file://`):

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Or deploy the folder as-is to GitHub Pages / Cloudflare Pages / Netlify —
there is no build step.

## How it works

- `index.html` + `styles.css` — page and styling.
- `app.js` — UI wiring only.
- `logic.js` — pure, dependency-free logic (`comfortVerdict`,
  `packingList`, `bestMonths`, `planTrip`); the same file runs in the
  browser and under Node.
- `data.json` — 158 destinations × 12 months: avg high/low (°C and °F),
  rainfall, rain days, humidity, sunshine hours, 1–10 comfort score
  (method: https://worldweatherweb.com/guides/how-our-comfort-score-works/) and a link to the
  full guide for that destination-month.

The verdict bands follow the comfort score (8–10 Excellent … 1 Harsh) and
add condition notes (heat, freezing nights, wet months, humidity, short
days). The packing list is threshold-driven from the same row — e.g. a
proper waterproof jacket appears only when the month is genuinely wet —
plus trip-type extras.

## Tests

```bash
node --test tests/logic.test.js
```

## Licence

Code: MIT (see `LICENSE`). Bundled data: CC BY 4.0 — attribute
WorldWeatherWeb, NASA POWER and Meteostat (see `DATA-LICENSE.md`):

> WorldWeatherWeb Climate Normals, https://worldweatherweb.com — underlying data NASA POWER and Meteostat, CC BY 4.0.

## Links

- Destination climate guides: https://worldweatherweb.com
- WordPress plugin (climate widget for your own site): https://wordpress.org/plugins/worldweatherweb-climate-widget/
- Comfort-score method: https://worldweatherweb.com/guides/how-our-comfort-score-works/