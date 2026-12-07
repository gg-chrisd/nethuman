// Renders the PNG icons and the og:image (assets/*.png). Re-run after changing the
// mark, wordmark, hero copy or palette. Not part of the site; nothing loads it.
//
//   python3 -m http.server 4321 &   # from the repo root
//   PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core \
//   CHROME=/path/to/chrome-headless-shell \
//   node scripts/render-assets.mjs
//
// Use Playwright's chromium_headless_shell: the system Chrome crashes headless with WebGL.
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const browser = await chromium.launch({ executablePath: process.env.CHROME });

// Icons: the mark (assets/mark.svg, dark-theme colours) on the site background,
// padded so it survives iOS corner rounding.
const mark = `<svg viewBox="0 0 64 64"><path d="M50.4 45.2A23 23 0 1 1 52.6 22" fill="none" stroke="#e8e9e4" stroke-width="8"/><circle cx="54" cy="34" r="6" fill="#ff5a1f"/><circle cx="32" cy="32" r="4" fill="#e8e9e4"/></svg>`;
for (const [file, size, pad] of [['apple-touch-icon.png', 180, 0.2], ['favicon-32.png', 32, 0.06]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const inner = Math.round(size * (1 - pad * 2));
  await page.setContent(`<body style="margin:0;background:#08090b;display:grid;place-items:center;width:${size}px;height:${size}px">${mark.replace('<svg', `<svg width="${inner}" height="${inner}"`)}</body>`);
  await page.screenshot({ path: `${root}/assets/${file}` });
  await page.close();
}

// og:image: the hero at 1200×630 as a still frame (reduced motion), with the nav,
// buttons, live clock and readouts removed so it reads as a card, not a screenshot.
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.addStyleTag({ content: '.nav, .hero__cta, .hero__readout, .hero__scroll { display: none !important; } .hero { padding: 64px 48px !important; min-height: 630px !important; }' });
await page.evaluate(() => dispatchEvent(new Event('resize')));
await page.waitForTimeout(1000);
await page.screenshot({ path: `${root}/assets/og.png` });
await browser.close();
