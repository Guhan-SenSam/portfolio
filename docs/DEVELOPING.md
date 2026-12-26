# Developing

## Layout

```
astro.config.mjs, wrangler.jsonc    static output to dist/; Cloudflare serves clean URLs with no trailing slash and dist/404.html for unknown paths
public/                             files served as they are: fonts, favicon, og image, robots.txt, _headers (cache rules)
scripts/                            live-data fetch, font subsetting, size budget, hosting check, page captures
tests/                              node --test suites run by npm test
tools/figures/                      Python 3 drawing generator: iso.py (helpers), build.py, one <name>.py per drawing, svg/ (generated, committed)
src/
  content/projects/*.md             write-up pages (collection defined in content.config.ts)
  data/                             project, research and record data; parts/<figure>.json; github.json and wakatime.json
  lib/                              site constants, live-data helpers, project lookup, SVG and parts loaders
  styles/                           design tokens and one CSS file per group of components
  components/                       shared TSX components
  figures/ContributionsChart.tsx    the one drawing written as TSX, because its trace comes from data
  sheets/                           one home-page sheet per file
  layouts/Base.astro                html, head, masthead, index tabs, back cover, the one inline script
  pages/                            index.astro, projects/[slug].astro, 404.astro, sitemap.xml.ts
```

## Rules the code relies on

- **No client JavaScript framework.** No `client:*` directive, no `useState`, `useEffect` or event handler props; ESLint enforces it. Behaviour is CSS plus the one inline script in `Base.astro` (draw-in on scroll, current index tab, and the texture bake below).
- **Dependencies point one way.** Pages import layouts, sheets, data and lib. Sheets import components and receive all content as props. Components never import data files.
- **Drawings are generated.** Each drawing is an SVG built by `tools/figures/<name>.py` from `src/data/parts/<name>.json` and injected raw by the `Figure` component. A drawn part, its callout and its parts-list row share one id in `data-p`; ten static CSS rules in `figure.css` link them on hover and focus. The element with class `hl` is the scope of that link and must never contain another `hl`.
- **Scroll cost.** The paper texture is procedural SVG noise, which is slow to repaint. After load the inline script draws each tile once into a canvas and swaps the `--grain` and `--tone` variables for the resulting bitmaps; without JavaScript the SVG stays. Six seconds after a figure starts drawing it gets class `done`, which removes the dash pattern the draw-in leaves on every stroke. The photo file is already black and white, so no CSS filter runs on it.
- **Colours.** Ink, paper and one accent, all in `src/styles/tokens.css`. No other hue.
- **Fonts.** Archivo and Overpass Mono, subset to Basic Latin by `npm run fonts` into `public/fonts/`. A character outside the subset falls back to a system font.
- **Nothing loads from another origin** at run time. Live figures are fetched by `npm run release` into committed JSON; a plain build never uses the network. A missing figure renders as an em dash.
- **Voice.** Copy about Guhan is first person, and the name is written "Guhan SenSam".

## Checks

`npm test` runs the type check, ESLint, a build, the `tests/` suites (slugs, write-up and data consistency, drawing ids, stale-SVG check, link resolution, no other-origin assets, a build with the network blocked), the size budget (150 KB compressed for the home page, excluding the photo; no script files; inline script under 3 KB) and a hosting check that serves `dist/` through `wrangler dev`, the local Cloudflare runtime, with `wrangler.jsonc`.

`npm run capture -- --thread <name> --key <name> --pages /,/projects/<slug>` drives headless Chrome over the built site and writes screenshots and `metrics.json` under `.captures/` (ignored by git). It checks horizontal scroll, callout sizes and overlap, tap-target sizes, idle animations, reduced motion, and the hover and focus link between parts lists and drawings. Run one capture at a time: `scripts/with-lock.sh capture npm run capture -- ...`.

## Not verified

Safari and other WebKit browsers have not been tested.
