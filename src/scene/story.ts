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
  /** Long enough to be read while it leaves, so its words arrive after the blocks but do not fade at the end. */
  long?: true;
  /** nothing but words, so the blocks stay as they were */
  text?: true;
}
export const chapters: Chapter[] = [
  { key: "opening", first: AT.bridge, turns: [] },
  { key: "quick", first: AT.skyline, turns: [] },
  { key: "words", first: AT.words, turns: [] },
  { key: "topicus", first: AT.one, turns: [[0.14, 0.38], [0.54, 0.82]] },
  { key: "thesis", first: AT.pairs, turns: [[0.34, 0.74]] },
  { key: "sides", first: AT.banks, turns: [], long: true },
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
  /** whether any part of the model can be in the window */
  seen: boolean;
  /** which place on the way here the reader has come to */
  stand: number;
  /** The thesis shows its second picture. */
  joined: boolean;
}
/** Words leave, then the blocks travel, then the next words arrive. */
const TRAVEL: [number, number] = [0.17, 0.83];
/** Under this line a place has gone behind the header. */
const HEAD = 64;

/** Reads the scroll position as a point in the story, and lets each chapter's words come and go with it. */
export function readStory(): Story {
  const h = innerHeight;
  const parts = chapters.map((c) => ({ ...c, el: find(c.key)! })).filter((c) => c.el);
  const boxes = parts.map((c) => c.el.getBoundingClientRect());
  const stages = parts.map((c) => frameOf(c.el.querySelector("[data-stage]")));
  let step = 0;
  let stand = 0;
  let joined = false;
  let gone = false;
  let underway = false; // the blocks are still on their way, so nothing further down can have them yet
  let reading = parts[0].key;
  parts.forEach((c, i) => {
    const box = boxes[i];
    const enter = i === 0 ? 1 : clamp(1 - box.top / h);
    if (enter > 0.5) reading = c.key;
    const mine = stages[i];
    if (c.text || (c.own && !mine)) return;
    // How far the blocks have come over to this chapter.
    const [leave, arrive] = TRAVEL;
    let come = i === 0 ? 1 : clamp((enter - leave) / (arrive - leave));
    const last = stages.slice(0, i).findLast(Boolean);
    if (underway) come = 0;
    else if (c.own && mine && last) {
      const past = HEAD - last.y - last.h;
      gone = past > 0;
      // This place may already be in full view when the last one leaves. Then it still builds up as the page moves on,
      // and is done by the time its chapter has come to the top.
      const seen = Math.min((h - mine.y) / Math.min(h * 0.6, mine.h), past / Math.max(1, Math.min(h * 0.24, past + box.top)));
      come = !gone ? 0 : c.own === "wait" ? 1 : clamp(seen);
    }
    underway ||= come < 1;
    if (enter <= 0 && come <= 0) return;
    const run = clamp(-box.top / Math.max(1, box.height - h));
    let inside = 0;
    for (const [a, b] of c.turns) inside += clamp((run - a) / (b - a));
    if (come > 0) {
      step = come < 1 ? c.first - 1 + come : c.first + inside;
      if (come === 1) gone = false;
    }
    if (c.key === "thesis") joined = inside >= 0.5;
    if (c.key === "path") stand = Math.min(PLACES - 1, Math.floor(run * PLACES));
    const show = clamp((enter - 0.76) / 0.2) * (c.long ? 1 : clamp(1 - (h * 0.96 - box.bottom) / (h * 0.24)));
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

let reading = "opening";
const listeners = new Set<() => void>();
export function setReading(next: string) {
  if (next === reading) return;
  reading = next;
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
/** The chapter that fills most of the window. */
export const useReading = () => useSyncExternalStore(subscribe, () => reading, () => "opening");
