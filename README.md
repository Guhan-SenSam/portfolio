# guhansensam.com

Guhan SenSam's personal site, version 3: an illustrated parts list. It is an Astro static site. React (TSX) components render at build time and nothing hydrates in the browser; the whole site runs on one small inline script.

## Commands

```sh
npm ci              # install (Node 26.13 or newer)
npm run dev         # dev server at http://127.0.0.1:4321
npm run build       # type check, build into dist/, size budget; no network
npm test            # type check, lint, build, tests, budget and hosting checks; no network, no browser
npm run preview     # serve dist/ at http://127.0.0.1:4322 through the local Cloudflare runtime
npm run release     # fetch live GitHub and WakaTime figures, then build
npm run deploy      # release, then publish to Cloudflare
```

Set `HOST=<address>` to serve on another interface, and `ALLOWED_HOST=<name>` if the dev server is reached by a host name.

## Deploying

The site is hosted on Cloudflare Workers as static assets (`wrangler.jsonc`): every file in `dist/` is served as it is and no Worker code runs. `npm run deploy` fetches the live figures, builds and runs `wrangler deploy`; it needs a Cloudflare login (`npx wrangler login`). If the live-data fetch fails, the committed figures in `src/data/github.json` and `src/data/wakatime.json` are deployed. A push to `main` runs `.github/workflows/deploy.yml`: `npm test`, then `npm run release` and `wrangler deploy`, using the repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Pull requests run the tests only.

## Changing content

- **A project's facts.** Name, line, year and language are in `src/data/tinkering.ts` and `src/data/shipped.ts`.
- **A write-up.** `src/content/projects/<slug>.md`: front matter for `figure`, `specs`, `steps` and `site`, then Markdown. The slug must exist in one of the two data files, with `line` and `year`.
- **Papers, patent, work history, awards.** `src/data/research.ts` and `src/data/record.ts`.
- **A drawing.** Edit `tools/figures/<name>.py`, then run `npm run figures -- <name>`. Never edit `tools/figures/svg/` by hand; `npm test` fails when a committed SVG is stale.
- **A parts list.** Edit `src/data/parts/<figure>.json`, then regenerate the drawing so its part ids match.

More detail for developers is in [`docs/DEVELOPING.md`](docs/DEVELOPING.md).
