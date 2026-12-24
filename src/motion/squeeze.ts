import gsap from "gsap";
import { atRest, BELOW, DRY, SEEN, WHOLE, type Bead, type Paste, type Pose } from "@/scene/grip";
import { stage } from "@/scene/stage";
import { isStill } from "./motion";

/**
 * The search is a tube. Pressing it brings a giant, who squeezes the other skills out of it: a thick rope that breaks into
 * pieces, and each piece drops into its place and swells to a skill. Closing it sends them back. The words themselves never
 * move. Every movement starts from wherever things are right now, so it can be turned round, cut short or started again at
 * any moment.
 */
interface Drop extends Bead {
  el: HTMLElement;
}
let drops: Drop[] = [];
let lumps: Drop[][] = [];
const LUMP = 360; // pixels of skills in one
/** how much of the rope is out of the tube */
const flow = { out: 0 };
let pose: Pose | null = null;
let label: HTMLElement | null = null;
/** what comes after the bar, and how far it still is from its new place */
let below: HTMLElement[] = [];
const glide = { y: 0 };
let tl: gsap.core.Timeline | null = null;
let nod: gsap.core.Tween | null = null;
/** the list was opened with the show, so it also closes with it */
let act = false;
let times = 0;

/** As tall as he can be with his head clear of the header, if the search is not too close to it. */
function tall() {
  const s = box(label!);
  return Math.min(2.45, Math.max(1.9, (s.top + s.height / 2 - 98) / s.height));
}
/** One column: no room for a giant beside the search. */
const isSlim = () => matchMedia("(max-width: 900px)").matches;
const box = (el: Element) => el.getBoundingClientRect();
/** Where the part after the bar begins. Ask before the list changes size. */
export const topBelow = (finder: HTMLElement) => box(finder.nextElementSibling!).top;
export const isMoving = () => !!tl;

/* ---------- drawing ---------- */
const between = (a: number, b: number, x: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));

/** The page takes over from the 3D piece once that lies where the skill belongs: first as wet as the rope, then dry. */
function drawDrop({ el, f }: Drop) {
  if (f >= DRY) return dry(el);
  el.style.opacity = (stage.scene ? between(SEEN, WHOLE, f) : f).toFixed(2);
  el.style.setProperty("--wet", stage.scene ? (1 - between(WHOLE, DRY, f)).toFixed(3) : "0");
}
function dry(el: HTMLElement) {
  el.style.opacity = "";
  el.style.removeProperty("--wet");
}

/** While he holds it, the search is part of the 3D scene. Its own shape and words make way for that. */
function drawTube() {
  if (!label) return;
  const t = pose?.tube ?? 0;
  const own = label.querySelector<HTMLElement>(".finder__tube");
  if (own) own.style.opacity = t > 0 ? (1 - between(0, 0.3, t)).toFixed(2) : "";
  if (t > 0) label.style.setProperty("--print", (1 - between(0, 0.5, t)).toFixed(2));
  else label.style.removeProperty("--print");
  label.parentElement!.style.rotate = pose?.tilt ? `${(-pose.tilt).toFixed(4)}rad` : "";
}

function draw() {
  if (pose) pose.clock = tl?.time() ?? 0;
  drops.forEach(drawDrop);
  drawTube();
  const paste: Paste | null = label && drops.some((d) => d.f < WHOLE) ? { pill: label, beads: drops, out: flow.out, drip: !pose } : null;
  stage.scene?.giant(pose, paste);
  const y = Math.abs(glide.y) < 0.05 ? "" : `0 ${glide.y.toFixed(1)}px`;
  for (const el of below) el.style.translate = y;
  dispatchEvent(new Event("scroll")); // the blocks belong to a place on the page, and that place is moving
}

/* ---------- setting up ---------- */
/** Two or three skills next to each other fall as one lump. What comes out first gets furthest, so every lump can drop
 *  almost straight down. */
function share(all: Drop[]) {
  const made: Drop[][] = [];
  let row = Infinity, long = 0;
  for (const d of all) {
    if (Math.abs(d.y - row) > 2 || long + d.w > LUMP) made.push([]), (long = 0);
    made[made.length - 1].push(d);
    row = d.y, long += d.w;
  }
  made.sort((a, b) => a[0].x + a[a.length - 1].x - b[0].x - b[b.length - 1].x);
  let nth = 0;
  // The longer their names, the more of the rope they get, but always enough for a proper lump.
  const wide = made.map((lump) => lump.reduce((sum, d) => sum + d.w, 0));
  const least = LUMP * 0.65, rope = wide.reduce((sum, w) => sum + Math.max(w, least), 0);
  made.forEach((lump, k) => lump.forEach((d) => ((d.lump = k), (d.nth = nth++), (d.part = ((d.w / wide[k]) * Math.max(wide[k], least)) / rope))));
  return made;
}
/** Something new starts. The page has already changed; this takes everything back to where it was seen last. Skills that
 *  were not there yet are still in the tube (`fresh` 0) or already in place (1). */
function start(finder: HTMLElement, was: number, fresh: 0 | 1, done?: () => void) {
  tl?.kill();
  nod?.kill();
  label = finder.querySelector("label");
  if (pose) pose.no = 0;

  const known = new Map(drops.map((d) => [d.el, d.f]));
  if (!drops.length) flow.out = fresh;
  drops.forEach((d) => dry(d.el));
  const s = box(label!);
  const [cx, cy] = [s.left + s.width / 2, s.top + s.height / 2];
  drops = [...finder.querySelectorAll<HTMLElement>(".finder__rest li")].map((el) => {
    const r = box(el);
    return { el, f: known.get(el) ?? fresh, x: r.left + r.width / 2 - cx, y: r.top + r.height / 2 - cy, w: r.width, h: r.height, nth: 0, lump: 0, part: 0 };
  });
  lumps = share(drops);

  glide.y += was - topBelow(finder);
  const next = (el: Element) => { const all: HTMLElement[] = []; for (let n = el.nextElementSibling; n; n = n.nextElementSibling) all.push(n as HTMLElement); return all; };
  below.forEach((el) => (el.style.translate = ""));
  below = [...next(finder), ...next(finder.closest("section")!)].filter((el) => box(el).top - Math.abs(glide.y) < innerHeight * 1.2);

  finder.dataset.moving = "";
  tl = gsap.timeline({
    onUpdate: draw,
    onComplete() {
      tl = null;
      delete finder.dataset.moving;
      draw();
      below = [];
      done?.();
    },
  });
  draw();
  return tl;
}

/** How far below the top of the list his feet are. The first skills go round them. */
export function makeRoom(finder: HTMLElement) {
  const rest = finder.querySelector<HTMLElement>(".finder__rest")!;
  const s = box(finder.querySelector("label")!);
  // the search may still be tilted, which makes the box round it higher
  const feet = pose ? s.top + s.height / 2 + pose.pill.offsetHeight * BELOW + 12 - box(rest.querySelector("ul")!).top : 0;
  rest.style.setProperty("--feet", `${Math.max(0, feet).toFixed(0)}px`);
}

/** He comes, or comes back, and is at the search after this many seconds. */
function arrive(t: gsap.core.Timeline, p: Pose) {
  const run = 0.6 * (1 - p.come);
  if (!p.come) p.turn = -1;
  t.to(p, { come: 1, duration: run, ease: "power1.out" }, 0)
    .to(p, { turn: -1, duration: Math.min(0.1, run / 2) }, 0)
    .to(p, { turn: 0, duration: 0.26, ease: "power2.out" }, Math.max(0, run - 0.18))
    .to(p, { hold: 1, duration: 0.22, ease: "power2.out" }, Math.max(0, run - 0.12));
  return run;
}

/** Three squeezes: one to try, a proper one, and then everything he has. [start, breath, how hard, how long, how much is out] */
const SQUEEZES = [
  { at: 0.24, body: 0.45, press: 0.62, long: 0.24, out: 0.18 },
  { at: 0.66, body: 0.75, press: 0.86, long: 0.32, out: 0.46 },
  { at: 1.18, body: 0.9, press: 0.92, long: 0.7, out: 1 },
];

/** how long the last of the rope takes to come out */
const RUSH = 0.62;

/* ---------- what the search can ask for ---------- */
/** The list has just been opened by hand. */
export function squeezeOut(finder: HTMLElement, was: number) {
  if (isStill() || document.documentElement.hasAttribute("data-flat")) return;
  act = true;
  label = finder.querySelector("label")!;
  if (!pose && stage.scene && !isSlim()) pose = { pill: label, above: tall(), come: 0, turn: -1, ...atRest };
  makeRoom(finder);
  const t = start(finder, was, 0);
  t.timeScale(times++ ? 1.7 : 1);
  t.to(glide, { y: 0, duration: 0.5, ease: "power3.out" }, 0);
  // Skills that were on their way back turn round at once.
  const waiting = drops.filter((d) => d.f <= 0);
  for (const d of drops) if (d.f > 0) t.to(d, { f: 1, duration: 0.55 * (1 - d.f), ease: "none" }, 0);
  if (!pose) {
    // One after another they drip from the search. Whatever is out of sight is there already.
    const s = box(label);
    [...lumps].sort((a, b) => a[0].y - b[0].y).forEach((lump, i) => {
      const fresh = lump.filter((d) => waiting.includes(d));
      if (s.top + lump[0].y > innerHeight) fresh.forEach((d) => (d.f = 1));
      else if (fresh.length) t.to(fresh, { f: 1, duration: 0.75, ease: "none" }, 0.04 + i * 0.06);
    });
    return draw();
  }

  const p = pose;
  const ready = arrive(t, p) + 0.04;
  if (!waiting.length) return void t.to(p, { ...atRest, hold: 1, duration: 0.2, ease: "power2.out" }, ready);
  t.to(p, { tube: 1, duration: 0.2, ease: "power2.out" }, ready - 0.04)
    .to(p, { grip: 1, duration: 0.16, ease: "power2.out" }, ready + 0.06)
    .to(p, { look: -1, duration: 0.26, ease: "power2.inOut" }, ready + 0.08)
    .to(p, { heave: -0.7, duration: 0.2, ease: "sine.out" }, ready + 0.04);
  SQUEEZES.forEach(({ at, body, press, long, out }, n) => {
    const from = ready + at;
    t.to(p, { heave: body, duration: 0.18, ease: "power3.out" }, from)
      .to(p, { press, duration: 0.18, ease: "power3.out" }, from)
      .fromTo(p, { wave: 0 }, { wave: 1, duration: long + 0.04, ease: "power1.inOut", immediateRender: false }, from + 0.02)
      .to(p, { tilt: 0.035 + 0.03 * n, duration: 0.24, ease: "power2.out" }, from)
      .to(p, { flat: out, duration: long, ease: "power1.inOut" }, from + 0.04);
    if (flow.out < out) t.to(flow, { out, duration: n < 2 ? long + 0.06 : RUSH, ease: n < 2 ? "power2.out" : "sine.inOut" }, from + 0.05);
    if (n < 2) t.to(p, { press: 0.06, duration: 0.18, ease: "power2.inOut" }, from + long).to(p, { heave: -0.45, duration: 0.2, ease: "sine.inOut" }, from + long);
  });

  const last = ready + SQUEEZES[2].at, over = last + SQUEEZES[2].long + 0.04;
  t.to(p, { heave: 1.3, press: 1.12, duration: over - last - 0.18, ease: "sine.in" }, last + 0.18); // and harder still
  // From the far end on the rope falls to pieces, while its last part is still coming.
  const lowest = Math.max(...drops.map((d) => d.y)), highest = Math.min(...drops.map((d) => d.y));
  const before = Math.max(flow.out, SQUEEZES[1].out);
  let cut = 0;
  lumps.forEach((lump, k) => {
    // not before all of it has left the mouth
    cut += lump.reduce((sum, d) => sum + d.part, 0);
    const still = Math.min(1, Math.max(0, (cut - before) / (1 - before || 1)));
    const free = last + 0.07 + (RUSH * Math.acos(1 - 2 * still)) / Math.PI;
    const dropping = lump.filter((d) => waiting.includes(d));
    const deep = (lump[0].y - highest) / Math.max(1, lowest - highest);
    if (dropping.length) t.to(dropping, { f: 1, duration: 0.66 + 0.18 * deep, ease: "none" }, Math.max(free, last + 0.24 + (k / lumps.length) * 0.46 + ((k * 7) % 4) * 0.014));
  });
  t.to(p, { press: 0, duration: 0.16, ease: "power2.inOut" }, over)
    .to(p, { heave: -0.35, duration: 0.18, ease: "sine.out" }, over)
    .to(p, { heave: 0, duration: 0.3, ease: "sine.inOut" }, over + 0.2)
    .to(p, { tilt: 0, duration: 0.3, ease: "back.out(2.4)" }, over + 0.12)
    .to(p, { flat: 0, duration: 0.26, ease: "power2.out" }, over + 0.14)
    .to(p, { grip: 0, duration: 0.16, ease: "power2.inOut" }, over + 0.2)
    .to(p, { tube: 0, duration: 0.2, ease: "power2.inOut" }, over + 0.28)
    .to(p, { look: 0, duration: 0.24, ease: "power2.inOut" }, over + 0.34);
}

/** Someone types: whatever was still to come is there now. Only the giant may finish his step. */
export function settle(finder: HTMLElement, was: number) {
  if (!tl) return;
  drops.forEach((d) => (d.f = 1));
  flow.out = 1;
  const t = start(finder, was, 1);
  t.to(glide, { y: 0, duration: 0.22, ease: "power3.out" }, 0);
  if (!pose) return;
  t.to(pose, { ...atRest, hold: pose.hold, clock: pose.clock, duration: 0.14, ease: "power2.out" }, 0);
  arrive(t, pose);
}

/** Back into the tube. `done`: nothing of the list can be seen any more. */
export function takeBack(finder: HTMLElement, was: number, done: () => void) {
  if (!act || isStill()) return clear(finder), done();
  const p = pose;
  const t = start(finder, was, 1, () => (clear(finder), done()));
  const n = Math.max(1, drops.length);
  // The mouth pulls, so the piece next to it goes first.
  for (const d of drops) t.to(d, { f: 0, duration: 0.34 * d.f, ease: "none" }, (1 - (d.lump + 1) / lumps.length) * Math.min(0.14, n * 0.02));
  t.to(flow, { out: 0, duration: 0.4 * flow.out, ease: "power2.in" }, 0.2);
  t.to(glide, { y: 0, duration: 0.42, ease: "power3.inOut" }, 0.1);
  if (!p) return;
  let go = 0;
  if (p.come > 0.9 && drops.length && flow.out > 0) {
    go = 0.62;
    t.to(p, { tube: 1, grip: 1, hold: 1, flat: 0.5, look: -1, heave: -0.4, duration: 0.14, ease: "power2.out" }, 0)
      .to(p, { press: -0.8, flat: 0, duration: 0.3, ease: "power2.in" }, 0.24)
      .fromTo(p, { wave: 1 }, { wave: 0, duration: 0.34, ease: "none", immediateRender: false }, 0.24)
      .to(p, { press: 0, heave: 0, duration: 0.14, ease: "power2.out" }, go - 0.06);
  }
  t.to(p, { tube: 0, grip: 0, press: 0, flat: 0, tilt: 0, heave: 0, look: 0, duration: 0.14, ease: "power2.out" }, go)
    .to(p, { hold: 0, duration: 0.14, ease: "power2.out" }, go + 0.08)
    .to(p, { turn: 1, duration: 0.18, ease: "power2.out" }, go + 0.1)
    .to(p, { come: 0, duration: 0.2 + 0.4 * p.come, ease: "power1.in" }, go + 0.14);
}

/** Nothing on his list. */
export function shakeHead() {
  if (!pose || isStill()) return;
  nod?.kill();
  nod = gsap.to(pose, { keyframes: { no: [0, 1, -1, 0.75, -0.5, 0], ease: "sine.inOut" }, duration: 0.8, onUpdate: () => stage.scene?.giant(pose) });
}

/** To the end of whatever is going on, at once. */
export const finish = () => void tl?.progress(1);

/** Everything as it was before anyone pressed. */
export function clear(finder: HTMLElement) {
  tl?.kill();
  nod?.kill();
  tl = pose = null;
  act = false;
  glide.y = flow.out = 0;
  drops.forEach((d) => dry(d.el));
  drops = [];
  draw();
  below = [];
  delete finder.dataset.moving;
  makeRoom(finder);
}
/** The window has another size: he goes if there is no room for him any more. */
export function refit(finder: HTMLElement) {
  finish();
  if (pose && isSlim()) (pose = null), draw();
  makeRoom(finder);
}

/** for looking at single moments */
export const holdSqueeze = (f: (t: gsap.core.Timeline) => void) => void (tl && f(tl));
