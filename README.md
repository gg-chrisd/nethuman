# NetHuman

One-page site for an AI training and engineering consultancy. "NetHuman" is a working name.

Plain static HTML, CSS and JS with no build step and no runtime dependencies, served by GitHub Pages.

## Run locally

ES modules don't load from `file://`, so serve the folder:

```sh
python3 -m http.server 4321
# open http://127.0.0.1:4321
```

## Layout

| Path | What |
|---|---|
| `index.html` | All content: nav, hero `[0.0]`, services `[1.0]`, approach `[2.0]`, about `[3.0]`, contact `[4.0]` |
| `styles.css` | Design tokens in `:root`; responsive breakpoint at 900px; reduced-motion overrides |
| `main.js` | UTC clock, cursor readout, label scramble, reveal-on-scroll, active nav, timeline progress |
| `hero.js` | Raw WebGL2 point-cloud sphere + orbit ring; pauses off-screen; static frame for reduced motion |
| `assets/wordmark.svg` | Original NETHUMAN wordmark (monoline strokes, 490×64 grid). Also inlined as `<symbol id="wordmark">` in `index.html` |
| `assets/mark.svg` | Orbit-ring mark; also the favicon |

See [HANDOFF.md](HANDOFF.md) for design decisions and next steps.
