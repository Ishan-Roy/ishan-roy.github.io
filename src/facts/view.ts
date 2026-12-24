import { useSyncExternalStore } from "react";
import { isStill } from "@/motion/motion";
import { stopTour } from "@/motion/travel";
import { tint } from "@/translator/store";

/** The whole site, or only the facts for whoever is in a hurry. The choice lives in the address, so it can be sent to someone. */
export type View = "full" | "facts";
let view: View = "full";
const listeners = new Set<() => void>();
const root = () => document.documentElement;
/** where each of the two was left */
const left = { full: 0, facts: 0 };

export const getView = () => view;
/** The facts lie on the screen and nothing of the full site does. */
export const onlyFacts = () => root().dataset.view === "facts";

/** Shows one of the two at once, where it was left. */
export function land(to: View) {
  if (to === "facts") root().dataset.view = "facts";
  else delete root().dataset.view;
  root().dataset.seen = ""; // the opening has had its entrance
  tint();
  scrollTo(0, left[to]);
  landed.forEach((l) => l());
}
export const leave = (from: View, at = scrollY) => void (left[from] = at);
export const placeOf = (which: View) => left[which];
const landed = new Set<() => void>();
export function onLand(l: () => void) {
  landed.add(l);
  return () => void landed.delete(l);
}

export const fetchShow = () => import("./show");

export function setView(next: View) {
  if (next === view) return;
  stopTour();
  view = next;
  const url = new URL(location.href);
  if (next === "facts") url.searchParams.set("view", "facts");
  else {
    url.searchParams.delete("view");
    if (url.hash.startsWith("#facts-")) url.hash = "";
  }
  history.replaceState(history.state, "", url);
  listeners.forEach((l) => l());

  const swap = () => {
    leave(next === "facts" ? "full" : "facts");
    if (next === "facts") left.facts = 0;
    land(next);
  };
  if (isStill() || root().hasAttribute("data-flat")) return swap();
  fetchShow().then(({ play }) => play(next), swap);
}

/** index.html has already read the address, before the first paint. */
export function startViewing() {
  if (root().dataset.view !== "facts") return;
  view = "facts";
  tint();
  listeners.forEach((l) => l());
}

/** Called at the choice itself, while the page still shows what it showed. */
export const onView = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useView = () => useSyncExternalStore(onView, () => view, (): View => "full");
