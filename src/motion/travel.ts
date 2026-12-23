import gsap from "gsap";
import { useSyncExternalStore } from "react";
import { restingPlace } from "@/scene/story";
import { stage } from "@/scene/stage";
import { getRead, setRead } from "@/translator/store";
import { isStill } from "./motion";

/** Moves the page along its story. The visitor's own scroll, key or touch always wins and ends the trip on the spot. */
let trip: gsap.core.Tween | null = null;
const halt = () => {
  trip?.kill();
  trip = null;
};
const LET_GO = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
if (typeof addEventListener === "function") LET_GO.forEach((e) => addEventListener(e, halt, { passive: true, capture: true }));

export function travelTo(place: () => number, seconds?: number, then?: () => void) {
  halt();
  const to = place();
  if (isStill()) {
    scrollTo(0, to);
    then?.();
    return;
  }
  const from = scrollY;
  const at = { f: 0 };
  // The end is measured again on the way, so something loading above it cannot make the trip miss.
  trip = gsap.to(at, {
    f: 1,
    duration: seconds ?? gsap.utils.clamp(0.5, 1.4, Math.abs(to - from) / innerHeight / 3),
    ease: "power2.inOut",
    onUpdate: () => scrollTo(0, from + (place() - from) * at.f),
    onComplete: () => {
      trip = null;
      then?.();
    },
  });
}

export function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  travelTo(
    () => el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(el).scrollMarginTop || "0"),
    undefined,
    () => {
      const start = el.matches(".app") ? el.querySelector("h3")! : el; // the panel would get a frame all round it
      if (!start.matches("a, button, input, [tabindex]")) start.tabIndex = -1;
      start.focus({ preventScroll: true });
    },
  );
}

/** Goes to a place on the page as a link would. What is folded up there opens first. */
let unfold = (_id: string) => {};
export function visit(id: string) {
  unfold(id);
  history.pushState(null, "", `#${id}`);
  requestAnimationFrame(() => goTo(id));
}

/** Links within the page travel there. */
export function followLinks(open: (id: string) => void) {
  unfold = open;
  const click = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const id = link?.hash.slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault();
    visit(id);
  };
  document.addEventListener("click", click);
  return () => document.removeEventListener("click", click);
}

/* ---------- the tour ---------- */
/** chapter, turn, seconds to get there, seconds to stay */
const STOPS: [string, number, number, number][] = [
  ["opening", 0, 0.6, 2.4],
  ["quick", 0, 1.8, 3.4],
  ["words", 0, 1.8, 5.4],
  ["topicus", 0, 1.6, 1.6],
  ["topicus", 1, 1.4, 1.2],
  ["topicus", 2, 1.6, 2.2],
  ["thesis", 0, 1.8, 2],
  ["thesis", 1, 1.8, 2.2],
  ["persona", 0, 1.8, 1.4],
  ["persona", 1, 2, 1.8],
  ["orders", 0, 1.8, 1.4],
  ["orders", 1, 2, 2],
  ["zwolle", 0, 1.8, 2.2],
  ["sides", 0, 1.8, 2.4],
  ["path", 0, 2, 0.5],
  ["path", 5, 4.5, 1.6],
  ["contact", 0, 2.4, 0],
];
let touring = false;
let wait = 0;
/** The tour looks at the wall from both sides, and always comes back to the side the visitor chose. */
let back: (() => void) | null = null;
let turnRound = 0;
function lookBehind() {
  const mine = getRead();
  turnRound = window.setTimeout(() => {
    setRead(mine === "it" ? "business" : "it");
    back = () => (setRead(mine), (back = null));
    turnRound = window.setTimeout(() => back?.(), 2600);
  }, 1100);
}
const listeners = new Set<() => void>();
const tellTour = (on: boolean) => {
  touring = on;
  listeners.forEach((l) => l());
};
const quit = (e: Event) => {
  if (e.type === "keydown" && ["Shift", "Control", "Alt", "Meta", "Tab"].includes((e as KeyboardEvent).key)) return;
  // Whoever reaches for a language control answers to the side they see now.
  if (e.target instanceof Element && e.target.closest(".words__walk, .switch")) back = null;
  stopTour();
};
export function stopTour() {
  if (!touring) return;
  halt();
  clearTimeout(wait);
  clearTimeout(turnRound);
  back?.();
  LET_GO.forEach((e) => removeEventListener(e, quit, { capture: true }));
  tellTour(false);
}
export function startTour() {
  stopTour();
  tellTour(true);
  LET_GO.forEach((e) => addEventListener(e, quit, { passive: true, capture: true }));
  const next = (i: number) => {
    if (!touring) return;
    if (i === STOPS.length) return stopTour();
    const [key, turn, travel, stay] = STOPS[i];
    travelTo(
      () => Math.min(restingPlace(key, turn), document.documentElement.scrollHeight - innerHeight),
      travel,
      () => {
        if (i === 0) stage.scene?.placeKeystone();
        if (key === "words") lookBehind();
        wait = window.setTimeout(() => next(i + 1), (isStill() ? Math.max(2.6, stay) : stay) * 1000);
      },
    );
  };
  next(0);
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useTouring = () => useSyncExternalStore(subscribe, () => touring, () => false);
