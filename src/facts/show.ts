import gsap from "gsap";
import { stage } from "@/scene/stage";
import { getSide, pigmentAt } from "@/translator/store";
import { COOL, fit, mouthAt, since, sink, smooth, type Mouth } from "./flow";
import { borrow, giveBack } from "./rest";
import type { Hole } from "./hole";
import { land, leave, placeOf, type View } from "./view";
export { point, ready, wake } from "./rest";

/**
 * Between the two views. In: colour, blocks and words run into the button as water runs into a hole. Out: lava comes
 * from the same button, throws the blocks back and leaves the page behind it as it cools. One timeline each, so
 * pressing again halfway turns it round.
 */
const root = document.documentElement;
/** Things that stay in one piece. Everything else is taken apart further. */
const WHOLE = "[data-word], img, svg, picture, video, button, input, table, .icon, [data-slot='slider'], [data-whole]";
/** Stays where it is in both views. */
const STAYS = ".switch__track, .hole, .bar__menu, .bar__back, .sr-only, .tag";

interface Piece {
  el: HTMLElement;
  dx: number;
  dy: number;
  /** which way round it lies along the stream, so that no word is ever turned upside down */
  lie: number;
  half: number;
  on: boolean;
}

const see = (c: string) => !/^(transparent|rgba\(.*, 0\)|.*\/ 0\))$/.test(c);
/** All that can be seen in the window, in pieces small enough to be carried off. */
function collect(mouth: Mouth): Piece[] {
  const [w, h] = [innerWidth, innerHeight];
  const pieces: Piece[] = [];
  const near = (r: DOMRect, by: number) => r.bottom > -by && r.top < h + by && r.right > -by && r.left < w + by;
  const take = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !near(r, 20)) return;
    const dx = r.left + r.width / 2 - mouth.x, dy = r.top + r.height / 2 - mouth.y;
    pieces.push({ el, dx, dy, lie: Math.round(sink(dx, dy, mouth, 0)!.way / Math.PI) * Math.PI, half: Math.max(r.width, r.height) / 2, on: true });
  };
  const visit = (el: HTMLElement) => {
    if (el.matches(STAYS) || !el.checkVisibility({ opacityProperty: true })) return;
    if (el.matches("section, [data-chapter]") && !near(el.getBoundingClientRect(), 60)) return;
    const style = getComputedStyle(el);
    const hidden = style.visibility === "hidden";
    const text = !hidden && Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.nodeValue!.trim());
    const painted = !hidden && (see(style.backgroundColor) || (parseFloat(style.borderTopWidth) > 0 && see(style.borderTopColor)));
    if (!hidden && (el.matches(WHOLE) || text || painted)) return take(el);
    for (const child of el.children) if (child instanceof HTMLElement || child instanceof SVGElement) visit(child as HTMLElement);
  };
  document.querySelectorAll<HTMLElement>(".full, .bar").forEach(visit);
  // an element inside a line of text can only be moved as a box of its own
  const lines = pieces.filter((p) => getComputedStyle(p.el).display === "inline");
  lines.forEach((p) => (p.el.style.display = "inline-block"));
  return pieces;
}
function clean(pieces: Piece[]) {
  for (const { el } of pieces) {
    el.style.translate = el.style.rotate = el.style.scale = "";
    if (el.style.display === "inline-block") el.style.display = "";
    el.style.opacity = "";
    if (!el.getAttribute("style")) el.removeAttribute("style");
  }
}

interface Show {
  kind: "in" | "out";
  tl: gsap.core.Timeline;
  /** what it will end in as it runs now */
  to: View;
  end: () => void;
}
let show: Show | null = null;
let blocks: gsap.core.Tween | null = null;

export async function play(next: View) {
  if (show) return turnRound(next);
  start(next);
}

function turnRound(next: View) {
  if (!show || show.to === next) return;
  show.to = next;
  const back = (show.kind === "in") === (next === "full");
  if (back && !show.tl.time()) return show.end(); // nothing has moved yet, and a clock at zero cannot run backwards
  show.tl.timeScale(back ? 1.25 : 1).reversed(back).resume();
  if (show.kind !== "out") return;
  // Blocks that are in the air cannot fly backwards, but they can be drawn back in.
  blocks?.kill();
  const button = middle();
  blocks = gsap.to(drawn, {
    p: back ? 1 : 0,
    duration: back ? Math.max(0.35, show.tl.time() / 1.25) : 0.7,
    ease: back ? "power1.in" : "power2.out",
    onUpdate: () => stage.scene?.pull(drawn.p, button),
  });
}
const drawn = { p: 0 };

const hole = () => document.querySelector<HTMLElement>(".hole__disc")!;
function middle() {
  const r = hole().getBoundingClientRect();
  return mouthAt(r.left + r.width / 2, r.top + r.height / 2, innerWidth, innerHeight);
}

function start(to: View) {
  const kind = to === "facts" ? "in" : "out";
  leave(to === "facts" ? "full" : "facts");
  if (to === "facts") leave("facts", 0);

  // Both views are there during the show: the facts lie under the colour, held in place where they are being read.
  root.dataset.show = kind;
  root.style.setProperty("--facts-top", `${-placeOf("facts")}px`);
  delete root.dataset.view;
  if (kind === "out") {
    root.dataset.seen = "";
    scrollTo(0, placeOf("full"));
    dispatchEvent(new Event("scroll")); // the blocks and the words of this chapter take their places now, not a frame later
    leave("full"); // in a window that has changed its shape, the same words lie elsewhere
  }

  const mouth = middle();
  let layers: Hole;
  try {
    layers = borrow();
    layers.spread(mouth, document.querySelector<HTMLElement>(".light")!.offsetHeight || innerHeight, hole().querySelector("img")!.offsetWidth);
  } catch (e) {
    console.warn(e);
    delete root.dataset.show;
    return land(to);
  }
  const pieces = collect(mouth);
  const now = { p: 0, open: 0 };
  drawn.p = 0;

  const draw = () => {
    layers.draw({ out: kind === "out", p: now.p, open: now.open, t: tl.time(), side: getSide(), ground: pigmentAt(getSide()) });
    if (kind === "in") {
      stage.scene?.pull(now.p, mouth);
      for (const piece of pieces) swallow(piece, mouth, now.p);
    } else for (const piece of pieces) surface(piece, mouth, now.p);
  };
  const end = () => {
    if (!show) return;
    const landed = show.to;
    show = null;
    tl.kill();
    calm();
    delete root.dataset.erupted;
    blocks?.kill();
    OFF.forEach((e) => removeEventListener(e, hurry, true));
    removeEventListener("resize", finish);
    document.removeEventListener("visibilitychange", finish);
    clean(pieces);
    leave("full"); // the page has moved along if the window changed its shape during the show
    delete root.dataset.show;
    land(landed);
    stage.scene?.pull(0, null);
    giveBack();
  };
  const finish = () => {
    if (!show) return;
    if (show.to === "full") stage.scene?.pull(0, null);
    end();
  };
  const hurry = (e: Event) => {
    if (e instanceof KeyboardEvent && (["Shift", "Control", "Alt", "Meta", "Tab"].includes(e.key) || (e.target as Element).closest?.(".hole"))) return;
    if (e.target instanceof Element && e.target.closest(".hole")) return;
    finish();
  };

  /** The 3D may still be on its way, for those who came straight to the facts. The mountain rumbles until it is here. */
  const erupt = () => {
    if (tl.reversed()) return;
    if (stage.scene) {
      stage.scene.erupt(mouth);
      requestAnimationFrame(() => requestAnimationFrame(() => show?.tl === tl && (root.dataset.erupted = "")));
      return;
    }
    if (waited) return;
    waited = true;
    tl.pause();
    const rumble = () => (tl.paused() ? layers.draw({ out: true, p: 0, open: 0.8 + Math.sin(performance.now() / 60) * 0.12, t: 0.2 + ((performance.now() / 1000) % 0.2), side: getSide(), ground: pigmentAt(getSide()) }) : calm());
    gsap.ticker.add(rumble);
    const slow = new Promise((ok) => setTimeout(ok, 3000));
    calm = () => gsap.ticker.remove(rumble);
    Promise.race([stage.load(), slow]).then(() => {
      calm();
      if (show?.tl !== tl) return;
      erupt();
      if (tl.paused()) tl.play();
    });
  };
  let waited = false;
  let calm = () => {};

  const tl = gsap.timeline({ paused: true, onUpdate: draw, onComplete: end, onReverseComplete: end });
  if (kind === "in") {
    tl.to(now, { open: 1, duration: 0.42, ease: "back.out(1.6)" }, 0)
      .to(now, { p: 1, duration: 1.45, ease: "sine.inOut" }, 0.14)
      .to(now, { open: 0, duration: 0.32, ease: "power2.in" }, 1.52);
  } else {
    tl.to(now, { open: 1, duration: 0.34, ease: "power2.in" }, 0)
      .to(now, { p: 1, duration: 1.75, ease: "sine.out" }, 0.26)
      .call(erupt, undefined, 0.24)
      .to(now, { open: 0, duration: 0.5, ease: "power2.inOut" }, 1.6);
  }
  show = { kind, tl, to, end };
  OFF.forEach((e) => addEventListener(e, hurry, { capture: true, passive: true }));
  addEventListener("resize", finish);
  document.addEventListener("visibilitychange", finish);
  try {
    draw();
  } catch (e) {
    console.warn(e);
    return finish();
  }
  if (hold) return hold(tl);
  // Getting ready takes longer than a frame. The clock starts when the first picture stands, or the hole would jump open.
  requestAnimationFrame(() => requestAnimationFrame(() => show?.tl === tl && tl.play()));
}
const OFF = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
/** for looking at single moments */
let hold: ((tl: gsap.core.Timeline) => void) | null = null;
export const holdShow = (f: typeof hold) => void (hold = f);

function swallow(piece: Piece, mouth: Mouth, p: number) {
  const { el, dx, dy, lie, half } = piece;
  const to = sink(dx, dy, mouth, p);
  if (!to) {
    if (piece.on) el.style.scale = "0";
    piece.on = false;
    return;
  }
  piece.on = true;
  // Close to the hole one end is pulled harder than the other: it turns along the stream, and gets longer and thinner.
  const near = to.torn;
  const s = fit(to.r, to.r0, half);
  el.style.translate = `${(to.x - dx).toFixed(1)}px ${(to.y - dy).toFixed(1)}px`;
  el.style.rotate = `${(to.turn + (to.way - lie - to.turn) * near).toFixed(3)}rad`;
  el.style.scale = `${(s * (1 + 1.5 * near)).toFixed(3)} ${(s * (1 - 0.4 * near)).toFixed(3)}`;
  el.style.opacity = near > 0 ? smooth(mouth.rim * 0.6, mouth.rim * 1.5, to.r).toFixed(3) : "";
}
/** Words come up once the lava over them has cooled down enough to read them. */
function surface(piece: Piece, mouth: Mouth, q: number) {
  const { el, dx, dy } = piece;
  const s = smooth(COOL * 0.42, COOL * 0.95, since(dx, dy, mouth.far, q));
  el.style.opacity = s.toFixed(3);
  el.style.translate = `0 ${((1 - s) * 14).toFixed(1)}px`;
}
