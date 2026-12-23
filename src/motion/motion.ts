import { useSyncExternalStore } from "react";

/** One place that knows whether things may move: the visitor's system setting, or the Pause button. */
const listeners = new Set<() => void>();
let paused = false;
const query = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
query?.addEventListener("change", () => listeners.forEach((l) => l()));

export const isStill = () => paused || !!query?.matches;
export const isPaused = () => paused;
export function setPaused(next: boolean) {
  paused = next;
  document.documentElement.toggleAttribute("data-paused", next);
  listeners.forEach((l) => l());
}
export function onMotionChange(l: () => void) {
  listeners.add(l);
  return () => void listeners.delete(l);
}
export const usePaused = () => useSyncExternalStore(onMotionChange, isPaused, () => false);
