import gsap from "gsap";
import { useSyncExternalStore } from "react";
import type { Read } from "@/content/types";
import { RAMP } from "@/generated/palette";
import { isStill } from "@/motion/motion";
import { morphText } from "./morph";

/**
 * Where the visitor stands: 0 is the business bank, 1 is the IT bank.
 * The page colour, the camera and the text all follow this one value, so a flip can be reversed halfway.
 */
const side = { v: 0 };
const readers = new Set<() => void>();
const walkers = new Set<(v: number) => void>();
let read: Read = "business";
let walk: gsap.core.Tween | null = null;

const root = () => document.documentElement;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const pigments = RAMP.map(rgb);

export function pigmentAt(v: number) {
  const x = Math.min(1, Math.max(0, v)) * (pigments.length - 1);
  const i = Math.min(pigments.length - 2, Math.floor(x));
  const f = x - i;
  return pigments[i].map((c, k) => Math.round(c + (pigments[i + 1][k] - c) * f));
}

function paint() {
  root().style.setProperty("--ground", `rgb(${pigmentAt(side.v).join(" ")})`);
  root().style.setProperty("--side", side.v.toFixed(3));
  if (side.v === 0 || side.v === 1) tint();
  root().dataset.tone = side.v < 0.58 ? "light" : "dark"; // where espresso starts to read better than white
  walkers.forEach((l) => l(side.v));
}

/** The browser's own bar on a phone takes the colour of the page. */
export function tint() {
  const page = side.v ? RAMP[RAMP.length - 1] : RAMP[0];
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", root().dataset.view === "facts" ? "#f5eee2" : page);
}

export function startReading() {
  read = root().dataset.read === "it" ? "it" : "business";
  side.v = read === "it" ? 1 : 0;
  tint();
  readers.forEach((l) => l());
  walkers.forEach((l) => l(side.v));
}

export function setRead(next: Read) {
  if (next === read) return;
  read = next;
  paint(); // hold the current colour: changing data-read alone would jump to the other one
  morphText(() => (root().dataset.read = next), isStill());

  const url = new URL(location.href);
  if (next === "it") url.searchParams.set("read", "it");
  else url.searchParams.delete("read");
  history.replaceState(history.state, "", url);
  try {
    localStorage.setItem("read", next);
  } catch {
    /* private mode: the choice just isn't remembered */
  }

  const to = next === "it" ? 1 : 0;
  walk?.kill();
  if (isStill()) {
    side.v = to;
    paint();
  } else {
    const distance = Math.abs(to - side.v);
    walk = gsap.to(side, { v: to, duration: 0.6 + distance, ease: "power3.inOut", onUpdate: paint });
  }
  readers.forEach((l) => l());
}

export const getSide = () => side.v;
export const getRead = () => read;
export function onSide(l: (v: number) => void) {
  walkers.add(l);
  return () => void walkers.delete(l);
}
const subscribe = (l: () => void) => {
  readers.add(l);
  return () => void readers.delete(l);
};
export const useRead = () => useSyncExternalStore(subscribe, () => read, (): Read => "business");
