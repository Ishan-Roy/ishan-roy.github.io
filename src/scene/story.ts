import { useSyncExternalStore } from "react";
import type { Frame, View } from "./bridge-scene";
import { AT, STEPS } from "./layouts";

/**
 * The page as one story. Each chapter owns one or more arrangements of the blocks; `turns` says over which part of its
 * own scroll the next one takes over. Scrolling back simply runs it backwards.
 */
interface Chapter {
  key: string;
  first: number;
  turns: [number, number][];
}
export const chapters: Chapter[] = [
  { key: "opening", first: AT.bridge, turns: [] },
  { key: "quick", first: AT.skyline, turns: [] },
  { key: "topicus", first: AT.one, turns: [[0.14, 0.38], [0.54, 0.82]] },
  { key: "thesis", first: AT.pairs, turns: [[0.34, 0.74]] },
  { key: "persona", first: AT.scatter, turns: [[0.34, 0.76]] },
  { key: "orders", first: AT.orders, turns: [[0.32, 0.74]] },
  { key: "zwolle", first: AT.round, turns: [] },
  { key: "apps", first: AT.shelf, turns: [] },
  { key: "sides", first: AT.banks, turns: [] },
  { key: "contact", first: AT.end, turns: [] },
];

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const find = (key: string) => document.querySelector<HTMLElement>(`[data-chapter="${key}"]`);
const frameOf = (el: Element | null | undefined): Frame | null => {
  if (!el || getComputedStyle(el).display === "none") return null;
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: Math.max(1, r.width), h: Math.max(1, r.height) };
};
export const isNarrow = () => matchMedia("(max-width: 560px), (max-width: 760px) and (min-height: 501px), (max-width: 1100px) and (orientation: portrait)").matches;

export interface Story extends View {
  chapter: string;
  /** whether any part of the model can be in the window */
  seen: boolean;
}

/** Reads the scroll position as a point in the story, and lets each chapter's words come and go with it. */
export function readStory(): Story {
  const h = innerHeight;
  const parts = chapters.map((c) => ({ ...c, el: find(c.key)! })).filter((c) => c.el);
  const boxes = parts.map((c) => c.el.getBoundingClientRect());
  let step = 0;
  let reading = parts[0].key;
  parts.forEach((c, i) => {
    const box = boxes[i];
    const enter = i === 0 ? 1 : clamp(1 - box.top / h);
    if (enter <= 0) return;
    const run = clamp(-box.top / Math.max(1, box.height - h));
    let inside = 0;
    for (const [a, b] of c.turns) inside += clamp((run - a) / (b - a));
    step = enter < 1 ? c.first - 1 + enter : c.first + inside;
    if (enter > 0.5) reading = c.key;
    // The words wait until the blocks have passed, and are gone before the next ones arrive.
    const show = clamp((enter - 0.7) / 0.24) * clamp(1 - (h * 0.94 - box.bottom) / (h * 0.36));
    c.el.style.setProperty("--show", show.toFixed(3));
    c.el.dataset.step = String(Math.round(inside) + 1);
  });
  const k = Math.min(STEPS - 2, Math.floor(step));
  const owner = (n: number) => parts.filter((c) => c.first <= n).at(-1);
  const place = (n: number) => frameOf(owner(n)?.el.querySelector("[data-stage]"));
  const from = place(k);
  const to = place(k + 1);
  const inside = (f: Frame | null) => !!f && f.y < h * 1.15 && f.y + f.h > -h * 0.15;
  return {
    step,
    scrollY,
    from: k === 0 ? from : (from ?? to),
    to,
    narrow: isNarrow(),
    chapter: reading,
    seen: (k === 0 && boxes[0].bottom > 0) || inside(from) || inside(to),
  };
}

/** Scroll position at which this step of a chapter has come to rest. */
export function restingPlace(key: string, turn = 0) {
  const c = chapters.find((x) => x.key === key)!;
  const el = find(key);
  if (!el) return 0;
  const top = el.getBoundingClientRect().top + scrollY;
  const room = Math.max(0, el.offsetHeight - innerHeight);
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
