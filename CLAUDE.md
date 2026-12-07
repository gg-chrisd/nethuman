# NetHuman site

Personal consultancy site. Not giffgaff work: **no Jira tickets**, and commit messages don't need a Jira key.

- Static HTML/CSS/JS with no build step and no npm dependencies. Keep it that way unless a migration to Astro is explicitly agreed (see HANDOFF.md).
- Never push to `main`. Work on a branch and open a PR; GitHub Pages publishes from `main`.
- Sign commits (`git commit -S`).
- **No Copilot reviews** on this personal repo. Don't request one or run `/address-review`. Use `/code-review` locally if a review is wanted.
- Preview with `python3 -m http.server 4321` and check desktop (1440×900) and mobile (390×844).
- Respect `prefers-reduced-motion` for any new motion.
- The wordmark is hand-drawn SVG paths. If you change it, update both `assets/wordmark.svg` and the `<symbol id="wordmark">` in `index.html`.
