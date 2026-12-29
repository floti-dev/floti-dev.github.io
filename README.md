# floti.dev

The website for Floti, served at [floti.dev](https://floti.dev) by GitHub Pages.
`CNAME` holds the domain.

The home page, the install guide (`/install/`) and the not-found page are
built with [Astro](https://astro.build) into static files. GitHub Pages serves
the built `dist/` folder, not the repository as it is: the Pages workflow
(`.github/workflows/pages.yml`) runs `npm test`, builds and deploys it on
every push to `main` and when run by hand, and the repository's Pages source
is set to GitHub Actions. A pull request to `main` is tested and built but not
deployed. After each deploy the workflow's check job
(`scripts/check-site.mjs`) requests the home page, the install guide, `/404`,
a made-up path and each release file from the live site, with a query that
gets past Pages' cache, until each answers as it should or 10 minutes pass,
and fails the run naming what did not. The pages must match, byte for byte,
the site that run uploaded, so a green run means that deploy is live. `npm test` runs the tests of the
scripts in `scripts/`.

```sh
npm install
npm run dev            # http://localhost:4321
npm run build          # dist/, what GitHub Pages serves
npm run preview:bundle # build, then preview/: the home page and the install
                       # guide shaped for a hosted preview
                       # (see scripts/preview-bundle.mjs)
```

All of the home page's wording, from the nav to the footer and what each
drawing says to a screen reader, is in `copy.yaml` at the root, with a comment
over each block saying where it shows. Edit it and rebuild; a missing or empty
entry stops the build and names the entry. Text inside the drawings (terminal
lines, file names) stays in their components, `src/components/graphics/`.

The strip of agents is `src/agents.ts`: each agent's name, its mark and
whether Floti supports it. An unsupported one shows muted. The marks are the
SVG files in `src/assets/agents/`, each with a comment saying where it came
from.

The install guide's prose is `install.md` at the root: Markdown, with the
headline, the paragraph under it and the not-released notice at its top. The
comment there says how to edit it. Its short labels sit in `copy.yaml` beside
the home page's.

Whether Floti is released is not set by hand: the build counts it as
released exactly when `update.json` is at the root of the repository, which
Floti's first stable release puts there (`scripts/release-state.mjs`; the
build log says which way it went and why). Until then the install guide says
Floti is not released yet and every install box marks its commands as not
live yet. `FLOTI_RELEASED=true` or `FLOTI_RELEASED=false` forces it either
way for a build, as does the `released` choice when the Pages workflow is run
by hand.

- Nothing on the site comes from another origin: no script, font, image,
  stylesheet or tracker. Fonts are self-hosted from `@fontsource`. Each page's
  Content-Security-Policy allows the site's own files and nothing inline, so
  the build never inlines a stylesheet or script and markup has no `style`
  attributes.
- The pages have two looks, Ink (dark) and Salt (light), and follow the
  system's setting. `src/styles/tokens.css` holds both, and the colours of the
  Floti window, which is dark in both. The `theme-color` lines in
  `src/layouts/Base.astro` repeat each look's ground.
- Type is IBM Plex Sans, with JetBrains Mono for commands and code. In Salt
  the tagline's blue words are in Gelasio italic.
- `src/assets/brand/` holds the logo's vector files: the wordmark, and the
  ship in a cut for each size the pages draw it at, less detailed the smaller
  it is. `ship-mid.svg` is for 40 to 127px (the bar, the footer, the not-found
  page and the share picture), `ship-least.svg` for 28 to 39px (the same on a
  phone) and `ship-least-plain-sail.svg` for less than 28px (the drawn Floti
  window). They are coloured from the tokens.
- The tab icons in `public/` are the dragon's head, as on the app's icon:
  `favicon.svg` and the 32px PNG are `assets/brand/icon-dragon-circle.svg` in
  the floti repository, and the 180px touch icon is `icon-dragon.svg` there.
- `public/og.png` is the 1200x630 picture a shared link shows: the logo over
  the hero's tagline in Ink. The home page's and the install guide's `og:` and
  `twitter:` meta point to it (`src/layouts/Base.astro`). It is
  `scripts/og-image.html` screenshotted with Playwright, which is not a
  dependency of the site; after changing the logo or `hero.headline`,
  render it again with any Playwright install and commit the PNG:
  `node scripts/og-image.mjs ../floti/node_modules/playwright` (or set
  `PLAYWRIGHT` to the folder; without either it imports `playwright`). Set
  `PLAYWRIGHT_CHANNEL=chrome` to use the installed Chrome when that Playwright
  has no browser of its own.
- The Floti window and the showcases' graphics are drawn in HTML, CSS and SVG
  and stand still. The only script the home page and the install
  guide run is the install box's (`src/scripts/install-box.ts`).
- Every page works at phone width.
- Floti's release job (`release.yml`'s `floti-dev` job, in the floti
  repository) commits `install.sh`, `install.ps1`, `update.json` and
  `update.json.minisig` to the root of this repository on each stable
  release. They are not in `public/`: the Pages workflow copies whichever of
  them are there into `dist/` after the build
  (`scripts/copy-release-files.mjs`), so floti.dev serves them at
  `/install.sh` and so on, and their commit starts the workflow that puts
  them live. The same commit brings `update.json`, so that build is the first
  to count Floti as released. Never commit these files by hand.
