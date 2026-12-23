import { useSyncExternalStore, type FocusEvent, type MouseEvent as Click, type PointerEvent as Pointer } from "react";
import type { BridgeScene } from "./bridge-scene";
import { COUNTS, type StepName } from "./layouts";

/** What the page and the 3D stage tell each other. */
interface Facts {
  placed: boolean; // the last block, in the opening
  ended: boolean; // and at the end of the page
  step: StepName; // which arrangement is being pointed at, and which part of it (-1: none)
  index: number;
  joined: boolean; // the thesis: every product now connects to the shared record
  piles: number;
  stand: number; // which place on the way here
}
let facts: Facts = { placed: false, ended: false, step: "seven", index: -1, joined: false, piles: COUNTS[0], stand: 0 };
const listeners = new Set<() => void>();
const first = facts;

export const stage: { scene: BridgeScene | null; load: () => Promise<void> } = { scene: null, load: () => Promise.resolve() };
export function tell(next: Partial<Facts>) {
  facts = { ...facts, ...next };
  listeners.forEach((l) => l());
}
export function pointAt(step: StepName, index: number) {
  if (facts.step === step && facts.index === index) return;
  tell({ step, index });
  stage.scene?.point(step, index);
}
export function arrange(choice: { piles?: number; stand?: number }) {
  tell(choice);
  stage.scene?.arrange(choice);
}
export const getStage = () => facts;
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useStage = () => useSyncExternalStore(subscribe, getStage, () => first);
/** The part of this arrangement that is being pointed at, or -1. */
export const usePointed = (step: StepName) => {
  const now = useStage();
  return now.step === step ? now.index : -1;
};
/** What a button needs so that pointing at it, focusing it or tapping it points at part of the model. */
export const pointer = (step: StepName, index: number) => ({
  onPointerEnter: (e: Pointer) => e.pointerType === "mouse" && pointAt(step, index),
  onPointerLeave: (e: Pointer) => e.pointerType === "mouse" && pointAt(step, -1),
  onFocus: (e: FocusEvent) => e.currentTarget.matches(":focus-visible") && pointAt(step, index),
  onBlur: () => pointAt(step, -1),
  // A finger has no hover, so a second tap lets go again. Mouse and keyboard are already pointing.
  onClick: (e: Click) => {
    const touched = (e.nativeEvent as PointerEvent).pointerType === "touch";
    pointAt(step, touched && facts.step === step && facts.index === index ? -1 : index);
  },
});

/** Labels that stay with a part of the model. */
export interface Tag {
  el: HTMLElement;
  step: number;
  /** seen from the business bank, and from the other one */
  p: readonly [readonly number[], readonly number[]];
}
export const tags = new Set<Tag>();
