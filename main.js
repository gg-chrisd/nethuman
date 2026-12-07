const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// UTC clock in the nav HUD
const clock = document.querySelector("[data-clock]");
const tick = () => { clock.textContent = new Date().toISOString().slice(11, 19); };
tick();
setInterval(tick, 1000);

document.querySelector("[data-year]").textContent = new Date().getFullYear();

// Cursor readout in the hero
const cursor = document.querySelector("[data-cursor]");
const pad = (n) => String(Math.round(n)).padStart(4, "0");
addEventListener("pointermove", (e) => {
  cursor.textContent = `X ${pad(e.clientX)} · Y ${pad(e.clientY)}`;
}, { passive: true });

// Text scramble for HUD labels
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/[]·—";
function scramble(el) {
  const target = el.dataset.text ?? (el.dataset.text = el.textContent);
  if (reduceMotion) return;
  let frame = 0;
  const total = 28;
  const run = () => {
    const progress = frame / total;
    el.textContent = [...target].map((ch, i) => {
      if (ch === " " || i / target.length < progress) return ch;
      return GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }).join("");
    if (frame++ < total) requestAnimationFrame(run);
    else el.textContent = target;
  };
  run();
}

// Reveal-on-scroll + scramble when labels enter
const io = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add("in");
    if (entry.target.hasAttribute("data-scramble")) scramble(entry.target);
    io.unobserve(entry.target);
  }
}, { rootMargin: "0px 0px -10% 0px" });
document.querySelectorAll(".reveal, [data-scramble]").forEach((el) => io.observe(el));

// Active nav link
const links = [...document.querySelectorAll(".nav__links a")];
const navIo = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    links.forEach((a) => a.classList.toggle("is-active", a.hash === `#${entry.target.id}`));
  }
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("section[id]").forEach((s) => navIo.observe(s));

// Approach timeline fills as you scroll through it
const steps = document.querySelector("[data-progress]");
const onScroll = () => {
  const r = steps.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height + innerHeight * 0.3)));
  steps.style.setProperty("--p", p.toFixed(3));
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();
