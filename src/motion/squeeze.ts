import gsap from "gsap";
import { BELOW, GRIP, leaving, thin, type Pose } from "@/scene/grip";
import { stage } from "@/scene/stage";
import { isStill } from "./motion";

/**
 * The search is a tube. Pressing it brings a giant, who squeezes the other skills out of it. Closing it sends them back.
 * Every movement starts from wherever things are right now, so it can be turned round, cut short or started again at any
 * moment.
 */
interface Drop {
  el: HTMLElement;
  /** 0: in the tube, 1: in its place */
  f: number;
  /** from its place to the mouth of the tube */
  dx: number;
  dy: number;
}
let drops: Drop[] = [];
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
const inOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2);
const out = (x: number) => Math.sin((x * Math.PI) / 2);
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** Down first, then along its row, like something soft out of a tube. It leaves the tube as a bead of its colour. */
function drawDrop({ el, f, dx, dy }: Drop) {
  if (f >= 1) return dry(el);
  el.style.translate = `${(dx * (1 - inOut(f))).toFixed(1)}px ${(dy * (1 - out(f))).toFixed(1)}px`;
  el.style.scale = (0.28 + 0.72 * out(clamp(f / 0.85))).toFixed(3);
  el.style.opacity = clamp(f * 12).toFixed(2);
  el.style.setProperty("--wet", clamp((0.8 - f) / 0.45).toFixed(2));
}
function dry(el: HTMLElement) {
  el.style.translate = el.style.scale = el.style.opacity = "";
  el.style.removeProperty("--wet");
}

/** The tube, thin where his hands are and thicker beside them. */
function drawTube() {
  const tube = label?.querySelector<HTMLElement>(".finder__tube");
  if (!tube) return;
  const press = pose ? pose.press * pose.grip * (1 - leaving(pose.pill).free) : 0;
  if (press < 0.004) return tube.removeAttribute("style");
  const w = label!.offsetWidth, r = label!.offsetHeight / 2, room = 8;
  const bump = (x: number, at: number, wide: number) => Math.exp(-(((x - at) / wide) ** 2));
  const top: string[] = [], bottom: string[] = [];
  for (let x = 0; x <= w; x += x < r || x > w - r ? 2 : 4) {
    const side = Math.min(x, w - x);
    const round = side < r ? Math.sqrt(r * r - (r - side) ** 2) : r;
    const held = Math.min(1, bump(x, w * (0.5 - GRIP), 26) + bump(x, w * (0.5 + GRIP), 26));
    const half = round * (1 - (1 - thin(press)) * held) + press * 5 * (bump(x, w / 2, 26) + bump(x, r, 18) + bump(x, w - r, 18));
    top.push(`${x}px ${(r + room - half).toFixed(1)}px`);
    bottom.unshift(`${x}px ${(r + room + half).toFixed(1)}px`);
  }
  tube.style.inset = `-${room}px 0`;
  tube.style.borderRadius = "0";
  tube.style.clipPath = `polygon(${top.concat(bottom).join()})`;
}

function draw() {
  drops.forEach(drawDrop);
  drawTube();
  stage.scene?.giant(pose);
  const y = Math.abs(glide.y) < 0.05 ? "" : `0 ${glide.y.toFixed(1)}px`;
  for (const el of below) el.style.translate = y;
  dispatchEvent(new Event("scroll")); // the blocks belong to a place on the page, and that place is moving
}

/* ---------- setting up ---------- */
/** Something new starts. The page has already changed; this takes everything back to where it was seen last. Skills that
 *  were not there yet are still in the tube (`fresh` 0) or already in place (1). */
function start(finder: HTMLElement, was: number, fresh: 0 | 1, done?: () => void) {
  tl?.kill();
  nod?.kill();
  label = finder.querySelector("label");
  if (pose) pose.no = 0;

  const known = new Map(drops.map((d) => [d.el, d.f]));
  const list = [...finder.querySelectorAll<HTMLElement>(".finder__rest li")];
  drops.forEach((d) => dry(d.el));
  const s = box(label!);
  const slim = isSlim();
  const mouth = slim ? [s.left + s.width / 2, s.bottom - 16] : [s.left + 12, s.top + s.height * 0.7];
  drops = list.map((el) => {
    const r = box(el);
    const dy = mouth[1] - r.top - r.height / 2;
    return { el, f: known.get(el) ?? fresh, dx: mouth[0] - r.left - r.width / 2, dy: slim ? Math.max(-150, dy) : dy };
  });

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
  const feet = pose ? s.top + s.height * (0.5 + BELOW) + 12 - box(rest.querySelector("ul")!).top : 0;
  rest.style.setProperty("--feet", `${Math.max(0, feet).toFixed(0)}px`);
}

/** He comes, or comes back, and is at the search after this many seconds. */
function arrive(t: gsap.core.Timeline, p: Pose) {
  const run = 0.52 * (1 - p.come);
  if (!p.come) p.turn = -1;
  t.to(p, { come: 1, duration: run, ease: "power1.out" }, 0)
    .to(p, { turn: -1, duration: Math.min(0.1, run / 2) }, 0)
    .to(p, { turn: 0, duration: 0.2, ease: "power2.out" }, Math.max(0, run - 0.14))
    .to(p, { hold: 1, duration: 0.18, ease: "power2.out" }, Math.max(0, run - 0.1));
  return run;
}

/* ---------- what the search can ask for ---------- */
/** The list has just been opened by hand. */
export function squeezeOut(finder: HTMLElement, was: number) {
  if (isStill() || document.documentElement.hasAttribute("data-flat")) return;
  act = true;
  label = finder.querySelector("label")!;
  if (!pose && stage.scene && !isSlim()) pose = { pill: label, above: tall(), come: 0, turn: -1, hold: 0, grip: 0, press: 0, no: 0 };
  makeRoom(finder);
  const t = start(finder, was, 0);
  t.timeScale(times++ ? 1.8 : 1);
  t.to(glide, { y: 0, duration: 0.5, ease: "power3.out" }, 0);
  // Skills that were on their way back turn round at once.
  const waiting = drops.filter((d) => d.f <= 0);
  for (const d of drops) if (d.f > 0) t.to(d, { f: 1, duration: 0.55 * (1 - d.f), ease: "none" }, 0);
  const fall = (d: Drop, at: number) => t.to(d, { f: 1, duration: 0.6, ease: "none" }, at);
  if (!pose) return void waiting.forEach((d, i) => fall(d, 0.06 + Math.min(i, 30) * 0.018));

  const p = pose;
  const ready = arrive(t, p) + 0.06;
  t.to(p, { grip: 1, duration: 0.1, ease: "power2.out" }, ready);
  const loads = waiting.length ? 3 : 0;
  const load = Math.ceil(waiting.length / 3);
  for (let n = 0; n < loads; n++) {
    const at = ready + 0.1 + n * 0.38;
    t.to(p, { press: 1, duration: 0.14, ease: "power3.out" }, at).to(p, { press: 0, duration: 0.2, ease: "power2.inOut" }, at + 0.17);
    waiting.slice(n * load, (n + 1) * load).forEach((d, i) => fall(d, at + 0.04 + i * 0.015));
  }
  t.to(p, { grip: 0, duration: 0.16, ease: "power2.inOut" }, ready + 0.1 + loads * 0.38 + 0.06);
}

/** Someone types: whatever was still to come is there now. Only the giant may finish his step. */
export function settle(finder: HTMLElement, was: number) {
  if (!tl) return;
  drops.forEach((d) => (d.f = 1));
  const t = start(finder, was, 1);
  t.to(glide, { y: 0, duration: 0.22, ease: "power3.out" }, 0);
  if (!pose) return;
  arrive(t, pose);
  t.to(pose, { press: 0, grip: 0, duration: 0.15, ease: "power2.out" }, 0);
}

/** Back into the tube. `done`: nothing of the list can be seen any more. */
export function takeBack(finder: HTMLElement, was: number, done: () => void) {
  if (!act || isStill()) return clear(finder), done();
  const p = pose;
  const t = start(finder, was, 1, () => (clear(finder), done()));
  const n = drops.length;
  drops.forEach((d, i) => t.to(d, { f: 0, duration: 0.34 * d.f, ease: "none" }, ((n - 1 - i) / Math.max(1, n)) * Math.min(0.16, n * 0.02)));
  t.to(glide, { y: 0, duration: 0.42, ease: "power3.inOut" }, 0.1);
  if (!p) return;
  t.to(p, { press: 0, grip: 0, hold: 0, duration: 0.14, ease: "power2.out" }, 0)
    .to(p, { turn: 1, duration: 0.16, ease: "power2.out" }, 0.04)
    .to(p, { come: 0, duration: 0.2 + 0.36 * p.come, ease: "power1.in" }, 0.08);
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
  glide.y = 0;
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
  if (pose && isSlim()) stage.scene?.giant((pose = null));
  makeRoom(finder);
}

/** for looking at single moments */
export const holdSqueeze = (f: (t: gsap.core.Timeline) => void) => void (tl && f(tl));
