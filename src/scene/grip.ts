/** What the giant and the search have to agree on. Apart from giant.ts, so that the page can use it before Three.js is there. */

/** What he is doing. Everything runs from 0 to 1 and can stop or turn back at any point. */
export interface Pose {
  /** the search: he stands behind it and holds it in both hands */
  pill: HTMLElement;
  /** how far he reaches above the middle of the search, in heights of it */
  above: number;
  /** 0: still outside the window on the right, 1: at the search */
  come: number;
  /** how far he has turned to where he walks: -1 left, 1 right, 0 he looks at the reader */
  turn: number;
  /** his hands: 0 hanging, 1 on top of the search, as if it were a counter */
  hold: number;
  /** 1: his hands are closed round it */
  grip: number;
  /** how hard he squeezes */
  press: number;
  /** shaking his head, -1 to 1 */
  no: number;
}

/** the same, below */
export const BELOW = 1.9;
/** where he holds it, from its middle, as part of its length */
export const GRIP = 0.21;
/** how thin it gets there */
export const thin = (press: number) => 1 - 0.46 * press;

/**
 * The words of the chapter fade as it scrolls away downwards. He cannot fade, so he walks off, and back again. As long as
 * the search can be read, he holds it. `here`: how far he is still there, `free`: how far his hands have let go.
 */
export function leaving(pill: HTMLElement) {
  const words = parseFloat(pill.closest<HTMLElement>("[data-chapter]")?.style.getPropertyValue("--show") || "1");
  const here = Math.min(1, words / 0.4);
  return { here, free: Math.min(1, (1 - here) * 5) };
}
