import { useSyncExternalStore } from "react";
import type { Frame, View } from "./bridge-scene";
import { AT, PLACES, STEPS } from "./layouts";

/**
 * The page as one story. Each chapter owns one or more arrangements of the blocks; `turns` says over which part of its
 * own scroll the next one takes over. Scrolling back simply runs it backwards.
 */
interface Chapter {
  key: string;
  first: number;
  turns: [number, number][];
  /** Words lie between this place and the last one. The blocks never cross them: they leave once the last place has
   *  scrolled away. "build": they rearrange as this one comes in. "wait": they already stand there. */
  own?: "build" | "wait";
  /** Its place lies below its words. In a window too low for both, the blocks would leave the window to get there, so
   *  then it is its "own" as well. */
  below?: true;
  /** nothing but words, so the blocks stay as they were */
  text?: true;
}
export const chapters: Chapter[] = [
  { key: "opening", first: AT.bridge, turns: [] },
  { key: "quick", first: AT.skyline, turns: [], below: true },
  { key: "words", first: AT.words, turns: [] },
  { key: "topicus", first: AT.one, turns: [[0.14, 0.38], [0.54, 0.82]] },
  { key: "thesis", first: AT.pairs, turns: [[0.34, 0.74]] },
  { key: "sides", first: AT.banks, turns: [], below: true },
  { key: "persona", first: AT.scatter, turns: [[0.34, 0.76]], own: "build" },
  { key: "orders", first: AT.orders, turns: [[0.32, 0.74]] },
  { key: "zwolle", first: AT.round, turns: [] },
  { key: "smaller", first: AT.round, turns: [], text: true },
  { key: "apps", first: AT.shelf, turns: [], own: "build" }, // folded up it has no place for blocks, and they pass it by
  { key: "path", first: AT.path, turns: [], own: "build" },
  { key: "study", first: AT.path, turns: [], text: true },
  { key: "contact", first: AT.end, turns: [], own: "wait" },
];

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const find = (key: string) => document.querySelector<HTMLElement>(`[data-chapter="${key}"]`);
const frameOf = (el: Element | null | undefined): Frame | null => {
  if (!el?.getClientRects().length) return null; // hidden, or folded up with what is around it
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: Math.max(1, r.width), h: Math.max(1, r.height) };
};
export const isNarrow = () => matchMedia("(max-width: 560px), (max-width: 760px) and (min-height: 501px), (max-width: 1100px) and (orientation: portrait)").matches;

export interface Story extends View {
  chapter: string;
  /** Words pass under the header, so it needs something behind it. */
  over: boolean;
  /** whether any part of the model can be in the window */
  seen: boolean;
  /** which place on the way here the reader has come to */
  stand: number;
  /** The thesis shows its second picture. */
  joined: boolean;
}
/** Words leave, then the blocks travel, then the next words arrive: how far a chapter has come in when its blocks set off
 *  and when they are there, and from where its words show. */
const LEAVE = 0.17;
const ARRIVE = 0.8;
const SPEAK = 0.7;
/** Under this line a place has gone behind the header. */
const HEAD = 64;

/** Reads the scroll position as a point in the story, and lets each chapter's words come and go with it. */
export function readStory(): Story {
  const h = innerHeight;
  const parts = chapters.map((c) => ({ ...c, el: find(c.key)! })).filter((c) => c.el);
  const boxes = parts.map((c) => c.el.getBoundingClientRect());
  const stages = parts.map((c) => frameOf(c.el.querySelector("[data-stage]")));
  /** how far down its chapter each place lies, in windows; only told of those below their words */
  const depth = parts.map((c, i) => (c.below && stages[i] ? (stages[i].y - boxes[i].top) / h : 0));
  // The bridge behind the opening on a wide window hangs lower than its chapter, so it cannot simply scroll away with it.
  const own = parts.map((c, i) => c.own ?? (depth[i] > 0.9 && stages.slice(0, i).some(Boolean) ? "build" : undefined));
  let step = 0;
  let stand = 0;
  let joined = false;
  let gone = false;
  let underway = false; // the blocks are still on their way, so nothing further down can have them yet
  let reading = parts[0].key;
  let over = false;
  parts.forEach((c, i) => {
    const box = boxes[i];
    const next = parts[i + 1];
    const enter = i === 0 ? 1 : clamp(1 - box.top / h);
    if (enter > 0.5) reading = c.key;
    // Words make way for blocks that cross the window: the deeper those go, the sooner they are past the words. Beside
    // blocks that keep to their own place they simply scroll.
    const speak = c.below ? Math.min(SPEAK, Math.max(0.48, 0.82 - depth[i] * 0.32)) : SPEAK;
    const come = i === 0 || c.text || own[i] ? 1 : clamp((enter - speak) / 0.2);
    const stay = next?.text || own[i + 1] ? 1 : clamp(1 - (h * 0.96 - box.bottom) / (h * 0.24));
    const show = come * stay;
    // From the moment its title reaches the header until its last line is past it.
    over ||= show > 0.02 && box.top < HEAD && box.bottom > 8 && c.el.querySelector("h1, h2")!.getBoundingClientRect().top < HEAD;
    const mine = stages[i];
    if (c.text || (c.own && !mine)) return;
    // How far the blocks have come over to this chapter.
    let here = i === 0 ? 1 : clamp((enter - LEAVE) / ((c.below ? 0.75 : ARRIVE) - LEAVE));
    if (underway) here = 0;
    else if (own[i] && mine) {
      const last = stages.slice(0, i).findLast(Boolean)!;
      const past = HEAD - last.y - last.h;
      gone = past > 0;
      // This place may already be in full view when the last one leaves. Then it still builds up as the page moves on,
      // and is done by the time its chapter has come to the top.
      const seen = Math.min((h - mine.y) / Math.min(h * 0.6, mine.h), past / Math.max(1, Math.min(h * 0.24, past + box.top)));
      here = !gone ? 0 : own[i] === "wait" ? 1 : clamp(seen);
    }
    underway ||= here < 1;
    if (enter <= 0 && here <= 0) return;
    const run = clamp(-box.top / Math.max(1, box.height - h));
    let inside = 0;
    for (const [a, b] of c.turns) inside += clamp((run - a) / (b - a));
    if (here > 0) {
      step = here < 1 ? c.first - 1 + here : c.first + inside;
      if (here === 1) gone = false;
    }
    if (c.key === "thesis") joined = inside >= 0.5;
    if (c.key === "path") stand = Math.min(PLACES - 1, Math.floor(run * PLACES));
    c.el.style.setProperty("--show", show.toFixed(3));
    c.el.dataset.step = String(Math.round(inside) + 1);
  });
  const k = Math.min(STEPS - 2, Math.floor(step));
  const place = (n: number) => stages[parts.findLastIndex((c) => c.first <= n && !c.text)] ?? null;
  const from = place(k);
  const to = place(k + 1);
  const inside = (f: Frame | null) => !!f && f.y < h * 1.15 && f.y + f.h > -h * 0.15;
  return {
    step,
    scrollY,
    from: k === 0 ? from : (from ?? to),
    to,
    gone: gone || (k > 0 && !!from && (from.y + from.h < -0.25 * h || from.y > 1.6 * h)),
    narrow: isNarrow(),
    chapter: reading,
    over,
    seen: (k === 0 && boxes[0].bottom > 0) || (!gone && inside(from)) || inside(to),
    stand,
    joined,
  };
}

/** Scroll position at which this step of a chapter has come to rest. */
export function restingPlace(key: string, turn = 0) {
  const c = chapters.find((x) => x.key === key)!;
  const el = find(key);
  if (!el) return 0;
  const top = el.getBoundingClientRect().top + scrollY;
  const room = Math.max(0, el.offsetHeight - innerHeight);
  if (key === "path") return top + (room * (turn + 0.5)) / PLACES;
  if (!c.turns.length || turn < 0) return top;
  const before = turn === 0 ? 0 : c.turns[turn - 1][1];
  const after = turn < c.turns.length ? c.turns[turn][0] : 1;
  return top + room * (turn === 0 ? 0 : before + (after - before) * 0.35);
}

/** Where the page has to stand for this element to be readable: not under the header, and with its chapter's words shown. */
export function readableAt(el: Element) {
  const to = scrollY + Math.min(0, el.getBoundingClientRect().top - HEAD - 32);
  const chapter = el.closest<HTMLElement>("[data-chapter]");
  if (!chapter || document.documentElement.hasAttribute("data-flat")) return to;
  // A pinned chapter is one window of words: once it stands still, everything in it is in view and stays there.
  const pinned = chapter.matches(".chapter");
  if (!pinned && Number(chapter.style.getPropertyValue("--show") || 1) > 0.98) return to;
  const start = chapter.getBoundingClientRect().top + scrollY;
  return Math.min(Math.max(pinned ? scrollY : to, start), start + Math.max(0, chapter.offsetHeight - innerHeight));
}

/** How far into a chapter the window is, by how much of the chapter has gone past its top: 0 when it has just filled the
 *  window, 1 when it is about to leave, and beyond those in windows. */
export function howFar(past: number, height: number, h: number) {
  const room = Math.max(0, height - h);
  return past < 0 ? past / h : past > room ? 1 + (past - room) / h : past / Math.max(1, room);
}
/** And back, for a chapter and a window that may have other heights by now. */
export function pastFor(far: number, height: number, h: number) {
  const room = Math.max(0, height - h);
  return far < 0 ? far * h : far > 1 ? room + (far - 1) * h : far * room;
}

/** The reader's place. A phone that is turned or a window that is resized gives every chapter another height, and this
 *  outlives it. */
let place: { el: HTMLElement; far: number; shape: string } | null = null;
let put = -1; // where the page itself last put the reader

/** Remembers the place, or goes back to it if the window has another shape than the last time. */
export function keepPlace(shape: string) {
  const h = innerHeight;
  if (place && place.shape !== shape) {
    const { el, far } = place;
    scrollTo({ top: scrollY + el.getBoundingClientRect().top + pastFor(far, el.offsetHeight, h), behavior: "instant" });
    place.shape = shape;
    put = scrollY;
    return;
  }
  // Until the reader scrolls on, the first place counts: while a window is dragged, small errors must not add up.
  if (put >= 0 && Math.abs(scrollY - put) < 2) return;
  put = -1;
  for (const { key } of chapters) {
    const el = find(key);
    const box = el?.getBoundingClientRect();
    if (!el || !box || box.top > h * 0.45 || box.bottom <= h * 0.45) continue;
    place = { el, shape, far: howFar(-box.top, box.height, h) };
    return;
  }
}

/** What the header has to know: the chapter that fills most of the window, and whether words pass under it. */
let head = { chapter: "opening", over: false };
const listeners = new Set<() => void>();
export function setReading({ chapter, over }: Story) {
  if (chapter === head.chapter && over === head.over) return;
  head = { chapter, over };
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useReading = () => useSyncExternalStore(subscribe, () => head.chapter, () => "opening");
export const useOver = () => useSyncExternalStore(subscribe, () => head.over, () => false);
