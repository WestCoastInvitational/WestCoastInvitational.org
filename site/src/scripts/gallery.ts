// Home page gallery: moving the rows. Expanding a photo lives in lightbox.ts.
import { lightbox } from "./lightbox";

const gallery = document.querySelector<HTMLElement>(".gallery")!;
const still = matchMedia("(prefers-reduced-motion: reduce)");

lightbox(gallery);

// This loop is the only thing that moves the rows. A CSS animation with its speed changed
// from script can paint at a different position than the script sees, which shows as a jump.
const STOP_MS = 900;
const START_MS = 1200;
const LONGEST_STEP_MS = 64; // after a stall, carry on instead of leaping ahead
const smooth = (t: number) => t * t * (3 - 2 * t);

const rows = [...gallery.querySelectorAll<HTMLElement>(".gallery__row")].map((row) => ({
  row,
  track: row.querySelector<HTMLElement>(".gallery__track")!,
  loopMs: Number(row.dataset.loop) * 1000,
  progress: 0,
  rate: 1,
  from: 1,
  to: 1,
  startedAt: 0,
  duration: 0,
}));

let pointer: { x: number; y: number } | null = null;
addEventListener(
  "pointermove",
  (e) => {
    pointer = e.pointerType === "touch" ? null : { x: e.clientX, y: e.clientY };
  },
  { passive: true }
);
document.documentElement.addEventListener("pointerleave", () => {
  pointer = null;
});

// Looked up every frame, so a row also stops when it scrolls under a resting cursor.
// The strips between rows count as the nearest row, so there's nowhere that stops nothing.
function rowUnderPointer() {
  if (!pointer) return null;
  const { x, y } = pointer;
  const under = document.elementFromPoint(x, y);
  if (!under || !gallery.contains(under)) return null;

  let nearest: HTMLElement | null = null;
  let nearestDistance = Infinity;
  for (const { row } of rows) {
    const box = row.getBoundingClientRect();
    const distance = Math.max(box.top - y, y - box.bottom, 0);
    if (distance < nearestDistance) {
      nearest = row;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function rowWithKeyboardFocus() {
  const active = document.activeElement;
  return active?.matches(".gallery__photo:focus-visible") ? active.closest(".gallery__row") : null;
}

let frameId = 0;
let lastFrame = 0;

function frame(now: number) {
  frameId = requestAnimationFrame(frame);
  const step = lastFrame ? Math.min(now - lastFrame, LONGEST_STEP_MS) : 0;
  lastFrame = now;

  const viewing = gallery.classList.contains("is-viewing");
  const hovered = rowUnderPointer();
  const focused = rowWithKeyboardFocus();

  for (const r of rows) {
    const to = viewing || r.row === hovered || r.row === focused ? 0 : 1;
    if (to !== r.to) {
      r.from = r.rate;
      r.to = to;
      r.startedAt = now;
      // A row that's already part-way there needs less time to finish.
      r.duration = (to === 0 ? STOP_MS : START_MS) * Math.max(0.35, Math.abs(to - r.rate));
    }
    if (viewing) {
      r.rate = 0; // the expanded photo has to return to the same spot
    } else if (r.rate !== r.to) {
      const t = Math.min(1, (now - r.startedAt) / r.duration);
      r.rate = t === 1 ? r.to : r.from + (r.to - r.from) * smooth(t);
    }
    if (r.rate === 0) continue;
    // Each row holds two copies of its photos, so moving by half of it loops seamlessly.
    r.progress = (((r.progress + (step * r.rate) / r.loopMs) % 1) + 1) % 1;
    r.track.style.transform = `translate3d(${-50 * r.progress}%, 0, 0)`;
  }
}

let onScreen = false;

function syncMotion() {
  const run = onScreen && !still.matches;
  if (run && !frameId) {
    frameId = requestAnimationFrame(frame);
  } else if (!run && frameId) {
    cancelAnimationFrame(frameId);
    frameId = 0;
    lastFrame = 0;
  }
  if (still.matches) for (const r of rows) r.track.style.transform = "";
}

new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
  syncMotion();
}).observe(gallery);
still.addEventListener("change", syncMotion);
