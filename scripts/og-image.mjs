// Renders public/og.png, the 1200x630 picture a shared floti.dev link shows:
// scripts/og-image.html with the logo (the ship and the wordmark in
// src/assets/brand) and the hero's tagline (copy.yaml's hero.headline) put in,
// screenshotted in Chromium in the dark look, Ink. Run it by hand after
// changing either, and commit the PNG.
//
//   node scripts/og-image.mjs [playwright]
//
// playwright is the folder of a Playwright install (or set PLAYWRIGHT to it);
// without one the script imports `playwright` as a package. Playwright is not
// one of the site's dependencies, and its Chromium must be installed
// (`npx playwright install chromium` from that install), unless
// PLAYWRIGHT_CHANNEL names an installed browser to use, such as chrome.

import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { headlineRuns } from './headline.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PAGE = new URL('./og-image.html', import.meta.url);
const OUT = resolve(ROOT, 'public/og.png');
const WIDTH = 1200;
const HEIGHT = 630;
const FONT = '500 100px "IBM Plex Sans"';

/** The Playwright module from the given install folder, else the package. */
async function loadPlaywright(spec) {
  if (!spec) {
    return import('playwright').catch((error) => {
      if (error?.code !== 'ERR_MODULE_NOT_FOUND') throw error;
      throw new Error('Playwright is not installed here: pass the folder of a Playwright install, or set PLAYWRIGHT to it.');
    });
  }
  return createRequire(import.meta.url)(resolve(spec));
}

/** copy.yaml's hero.headline, the text the picture shows, as lines of runs. */
async function readHeadline() {
  const copy = parse(await readFile(resolve(ROOT, 'copy.yaml'), 'utf8'));
  const headline = copy?.hero?.headline;
  if (!Array.isArray(headline) || headline.length === 0 || headline.some((line) => typeof line !== 'string')) {
    throw new Error('copy.yaml: "hero.headline" is not a list of lines.');
  }
  return headlineRuns(headline);
}

/** A brand SVG, decorative here: the picture's alt names it. */
async function readBrand(name) {
  const svg = await readFile(resolve(ROOT, `src/assets/brand/${name}.svg`), 'utf8');
  return svg
    .trim()
    .replace(/\s(role|aria-label)="[^"]*"/g, '')
    .replace('<svg ', '<svg aria-hidden="true" ');
}

async function main() {
  const [headline, ship, word] = await Promise.all([readHeadline(), readBrand('ship-silhouette'), readBrand('wordmark')]);
  const { chromium } = await loadPlaywright(process.argv[2] ?? process.env.PLAYWRIGHT);

  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
  try {
    const page = await browser.newPage({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: 1,
      colorScheme: 'dark',
    });
    await page.goto(pathToFileURL(fileURLToPath(PAGE)).href);
    const problem = await page.evaluate(
      async ({ headline, ship, word, font, width, height }) => {
        document.getElementById('logo').innerHTML = ship + word;
        const h1 = document.getElementById('headline');
        for (const runs of headline) {
          const line = document.createElement('div');
          for (const { text, blue } of runs) {
            const run = document.createElement(blue ? 'em' : 'span');
            run.textContent = text;
            line.append(run);
          }
          h1.append(line);
        }
        await document.fonts.load(font, h1.textContent);
        await document.fonts.ready;
        if (!document.fonts.check(font, h1.textContent)) return 'the IBM Plex Sans font file did not load';
        for (const id of ['logo', 'headline']) {
          const box = document.getElementById(id).getBoundingClientRect();
          if (box.left < 0 || box.top < 0 || box.right > width || box.bottom > height) {
            return `#${id} runs past the ${width}x${height} frame`;
          }
        }
        return null;
      },
      { headline, ship, word, font: FONT, width: WIDTH, height: HEIGHT },
    );
    if (problem) throw new Error(`og-image.html: ${problem}.`);
    await page.screenshot({ path: OUT, type: 'png' });
  } finally {
    await browser.close();
  }
  console.log(`Wrote ${OUT}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
