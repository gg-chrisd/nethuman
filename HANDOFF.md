# Handoff: NetHuman site

This repo holds a working mock of a one-page consultancy site. This doc is for whoever picks it up next.

![Hero](docs/hero-desktop.png)

## Starting a session

1. In Conductor, add the repository by cloning `git@github.com:gg-chrisd/nethuman.git`, then open a workspace on it. The default branch is `main`.
2. Suggested first prompt: *"Read HANDOFF.md and CLAUDE.md, then work through the open items in Next steps."*
3. The repo's `CLAUDE.md` holds the standing rules: no Jira, no Copilot, never push to `main`, signed commits.

## Brief

- A personal AI consultancy offering AI training, AI engineering consultancy and possibly other services later.
- **NetHuman is a working name** for mocks and the MVP. The final name isn't decided yet.
- Hosted on GitHub Pages from `gg-chrisd/nethuman`, a personal account that isn't managed by an employer.
- A single scrolling page. There isn't much content yet, so no multi-page site.
- This is personal work, not giffgaff work, so there are no Jira tickets.

### Visual references

| Reference | What we took from it | What it uses |
|---|---|---|
| [Atlas Motion](https://www.awwwards.com/sites/atlas-motion-system) ([live](https://atlasmotion.com/)) | Overall visual design and **the logo style** | Built by Lusion with Astro and WebGL. Text font is Suisse Int'l, which is commercial and paid. The logo is a **custom-drawn SVG, not a font** |
| [Marble Imaging](https://www.awwwards.com/sites/marble-imaging) ([live](https://www.marble-imaging.de/)) | Futuristic, space-age HUD interface; numbered `[ 1.0 ]` section labels | Built with Framer. Fonts are **Geist and Geist Mono** |

## Decisions made

| Decision | Choice | Why |
|---|---|---|
| Stack | Plain static HTML, CSS and JS, with no build step and no dependencies | One page doesn't need a framework yet, and Pages serves it as it is. Astro (which Atlas uses) is the planned upgrade if the site gains pages or a blog |
| Fonts | Geist (sans) and Geist Mono (HUD labels, readouts), self-hosted in `assets/fonts/` as variable-weight Latin woff2 files (Fontsource 5.3.0 builds), with the OFL licence alongside | Free open licence, and it matches both references. Suisse Int'l was rejected because it's paid. Self-hosted so no visitor data goes to Google |
| Wordmark | **Original** NETHUMAN wordmark, hand-drawn as SVG strokes in the Atlas style: rounded single-weight strokes, A with no crossbar, wide letter spacing | Atlas's logo is their brand, so we drew our own in the same spirit. Each letter is a separate path on a 64-unit-tall grid with a 10-unit stroke, so it's easy to redraw for a new name |
| Mark | Open orbit ring with an orange node and a centre dot (`assets/mark.svg`) | Fits "network and person" and the space-age theme, and is deliberately unlike Atlas's ring of ticks |
| Palette | Background `#08090b`, text `#e8e9e4`, muted `#8a8d88`, accent `#ff5a1f` (signal orange) | Dark space-age look with a single accent. The tokens are in `:root` in `styles.css` |
| Motion | Raw WebGL2 point-cloud hero, IntersectionObserver reveals, scrambling labels, no smooth-scroll library | Keeps it dependency-free. GSAP and Lenis are an option later if the motion gets more ambitious |
| Accessibility | Reduced-motion users get a still hero and no animations. Skip link, focus styles, `sr-only` heading for the wordmark | |

## Current state

- **Live at https://gg-chrisd.github.io/nethuman/**. GitHub Pages deploys from `main` (root), and every merge to `main` publishes.
- **[PR #1](https://github.com/gg-chrisd/nethuman/pull/1)** (`feat/mvp-mock`), with the full mock and these docs, merged on 7 Dec 2026.
  - Two Copilot review passes were run before we decided against Copilot on personal repos. All 8 findings were fixed and their threads resolved: reduced-motion changes are now followed live, the shader `smoothstep` edges are correct, content is visible without JS, the active-nav band uses pixel margins and clears at the hero, the marquee has no gap, and the grid mask no longer fades content.
- Sections: hero, services (Training, Engineering, Advisory), approach (Discover, Prototype, Ship, Enable), about, contact.
- Checked at 1440×900 and 390×844 with Playwright and Chromium's headless shell. The system Chrome crashes in headless mode with WebGL, so use Playwright's bundled `chromium_headless_shell`.

### Placeholders to replace

- `hello@nethuman.example` and the "Book a 30-min call" button, which currently links to `#`.
- The about copy and the specs strip (focus, stack, base, availability "Q1 2027"). They're plausible but not final.
- The services copy and tags, and any additional services.
- The meta description and share text. The `og:image` shows the current name, tagline and lede, so re-render it when they change.

## Next steps (suggested order)

1. ~~**Merge PR #1 and enable Pages.**~~ Done. All asset paths are relative, so the site works under the `/nethuman/` subpath.
2. ~~**Self-host the fonts.**~~ Done. The page makes no third-party requests, which keeps the footer's "no trackers" claim true.
3. **Contact:** a Cal.com (or similar) booking link, and a real email address once the domain exists. If a form is wanted, use Formspree or Tally, since Pages has no backend.
4. **Name and domain:** check trademarks (UK IPO and EUIPO) and domain availability for the final name, then buy the domain. Add a `CNAME` file and set the custom domain in Pages, with HTTPS enforced. Then update the absolute URLs in `index.html` (`canonical`, `og:url`, `og:image`). If the name changes, redraw the wordmark and re-run `scripts/render-assets.mjs`.
5. ~~**Polish.**~~ Done. Added an `og:image` and social tags, PNG and Apple touch icons (rendered by `scripts/render-assets.mjs`), an SVG favicon that switches to dark on light browser tabs, a dimmer hero sphere on narrow screens, and nav numbers with enough contrast. Keyboard check: every focus stop shows the ring and stays clear of the fixed nav.
   - Lighthouse (headless, local): accessibility, best practices and SEO all score 100. Performance is about 70 on mobile and 77 on desktop. All of the gap is total blocking time from the WebGL hero: with `hero.js` blocked, mobile scores 100. Headless Chrome renders WebGL in software (SwiftShader), so every frame is a long task. On a real GPU the frames are cheap, so check the live site with PageSpeed Insights before optimising. Deferring the WebGL set-up until after load was tried and made mobile LCP worse (1.6 s → 2.4 s), so it was reverted.
6. **Analytics (optional):** cookieless only (Plausible or GoatCounter), so no cookie banner is needed.
7. **Later:** move to Astro if case studies or a blog arrive. The sections map one-to-one onto components.

## Working notes

- Preview: `python3 -m http.server 4321` in the repo root.
- Curl may be blocked in agent sessions. If so, ask the user to download files to `~/Downloads` and copy them from there.
- Lighthouse isn't installed globally. `npm install lighthouse` into a scratch folder under `.context/`, then set `CHROME_PATH` to Playwright's full Chromium (`chromium-*/chrome-mac-arm64/Google Chrome for Testing.app`), with `--chrome-flags="--headless=new --use-angle=swiftshader"`.
- Screenshots: use Node with `playwright-core` and `executablePath` pointing at `~/Library/Caches/ms-playwright/chromium_headless_shell-*/…/chrome-headless-shell`. On this Mac the system `node` is x86_64 and gets killed, so use the nvm arm64 node at `~/.nvm/versions/node/v24.18.0/bin/node`.
- Commits are signed. Sessions started from some tools lack `SSH_AUTH_SOCK`, so get it from `launchctl getenv SSH_AUTH_SOCK`.
- The hero shader caught one real bug: uniform precision has to match between the vertex and fragment shaders (both use `highp`).
