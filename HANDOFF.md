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
- The meta description, plus social-sharing images: no `og:image` yet.

## Next steps (suggested order)

1. ~~**Merge PR #1 and enable Pages.**~~ Done. All asset paths are relative, so the site works under the `/nethuman/` subpath.
2. ~~**Self-host the fonts.**~~ Done. The page makes no third-party requests, which keeps the footer's "no trackers" claim true.
3. **Contact:** a Cal.com (or similar) booking link, and a real email address once the domain exists. If a form is wanted, use Formspree or Tally, since Pages has no backend.
4. **Name and domain:** check trademarks (UK IPO and EUIPO) and domain availability for the final name, then buy the domain. Add a `CNAME` file and set the custom domain in Pages, with HTTPS enforced. Redraw the wordmark if the name changes.
5. **Polish:** an `og:image` (render the hero to 1200×630), PNG and Apple touch icons, a Lighthouse pass, keyboard testing, and a dimmer hero sphere on mobile (it sits behind the label at 390px).
6. **Analytics (optional):** cookieless only (Plausible or GoatCounter), so no cookie banner is needed.
7. **Later:** move to Astro if case studies or a blog arrive. The sections map one-to-one onto components.

## Working notes

- Preview: `python3 -m http.server 4321` in the repo root.
- Curl may be blocked in agent sessions. If so, ask the user to download files to `~/Downloads` and copy them from there.
- Screenshots: use Node with `playwright-core` and `executablePath` pointing at `~/Library/Caches/ms-playwright/chromium_headless_shell-*/…/chrome-headless-shell`. On this Mac the system `node` is x86_64 and gets killed, so use the nvm arm64 node at `~/.nvm/versions/node/v24.18.0/bin/node`.
- Commits are signed. Sessions started from some tools lack `SSH_AUTH_SOCK`, so get it from `launchctl getenv SSH_AUTH_SOCK`.
- The hero shader caught one real bug: uniform precision has to match between the vertex and fragment shaders (both use `highp`).
