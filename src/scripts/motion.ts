// Motion for every page: content that comes in as it is scrolled to, surfaces that light up under the
// pointer, screenshots that lean towards it. All of it is an addition: without this script, and for
// visitors who ask for reduced motion, the page is simply there.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

// Reveal on scroll. Only what is below the window when the page opens is hidden first, so nothing that
// the visitor already sees blinks away.
if (!still && "IntersectionObserver" in window) {
  const candidates = document.querySelectorAll<HTMLElement>(
    [
      ".section-head",
      ".row-text",
      ".row .shot",
      ".cards > li",
      ".index > li",
      ".pair > div",
      ".band",
      ".speed",
      ".prose > *",
      ".shots > *",
      ".platform",
      ".steps > li",
      ".table-wrap",
      ".closing > *",
    ].join(","),
  );
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        seen.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  for (const el of candidates) {
    if (el.getBoundingClientRect().top < innerHeight * 0.92) continue;
    // Neighbours in a grid come in one after the other.
    const order = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.style.setProperty("--order", String(Math.min(order, 8)));
    el.classList.add("reveal");
    seen.observe(el);
  }
}

if (fine) {
  // A light that follows the pointer across cards and panels.
  const lit = ".card, .band, .platform, .aside, .speed-demo";
  document.addEventListener(
    "pointermove",
    (event) => {
      const el = (event.target as Element).closest?.<HTMLElement>(lit);
      if (!el) return;
      const box = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${event.clientX - box.left}px`);
      el.style.setProperty("--my", `${event.clientY - box.top}px`);
    },
    { passive: true },
  );

  // Screenshots lean towards the pointer.
  if (!still) {
    for (const shot of document.querySelectorAll<HTMLElement>(".row .shot, .shots .shot")) {
      shot.classList.add("tilt");
      shot.addEventListener("pointermove", (event) => {
        const box = shot.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        shot.style.setProperty("--rx", `${(-y * 5).toFixed(2)}deg`);
        shot.style.setProperty("--ry", `${(x * 7).toFixed(2)}deg`);
        shot.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
        shot.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
      });
      shot.addEventListener("pointerleave", () => {
        shot.style.setProperty("--rx", "0deg");
        shot.style.setProperty("--ry", "0deg");
      });
    }
  }
}

// The window on the home page's stage lies back and stands up as it is scrolled into view; the header
// takes its glass once the page has moved.
const stage = document.querySelector<HTMLElement>(".showcase");
let queued = false;
const scrolled = () => {
  queued = false;
  document.documentElement.classList.toggle("scrolled", scrollY > 12);
  if (!stage || still) return;
  const box = stage.getBoundingClientRect();
  const t = Math.min(Math.max((innerHeight - box.top) / (innerHeight * 0.85), 0), 1);
  stage.style.setProperty("--stand", (t * t * (3 - 2 * t)).toFixed(3));
};
addEventListener(
  "scroll",
  () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(scrolled);
  },
  { passive: true },
);
scrolled();
