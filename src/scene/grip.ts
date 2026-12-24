/** What the page and the giant's part of the 3D scene have to agree on. Apart from them, so that the page can use it before
 *  Three.js is there. */

/** What he is doing. Everything can stop or turn back at any point. From 0 to 1, unless it says otherwise. */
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
  /** 1: his fingers are closed round it */
  grip: number;
  /** how hard he squeezes. Below 0 the tube fills up again. */
  press: number;
  /** his whole body: -1 drawn up to take a breath, 1 bearing down on the tube */
  heave: number;
  /** -1: he looks at the mouth of the tube, 0: at the reader */
  look: number;
  /** shaking his head, -1 to 1 */
  no: number;
  /** 0: the search as it is, 1: a tube with a mouth on the left and a folded end on the right */
  tube: number;
  /** how much has been squeezed out of it */
  flat: number;
  /** the bulge under his fingers on its way to the mouth */
  wave: number;
  /** how far the mouth points down, in radians */
  tilt: number;
  /** seconds, for what trembles */
  clock: number;
}
export const atRest = { hold: 0, grip: 0, press: 0, heave: 0, look: 0, no: 0, tube: 0, flat: 0, wave: 0, tilt: 0, clock: 0 };

/** One skill, on its way out of the tube. Places are pixels from the middle of the search, y downwards. */
export interface Bead {
  x: number;
  y: number;
  w: number;
  h: number;
  /** its place in the rope, 0 is the end that came out first */
  nth: number;
  /** what falls as one piece, and only comes apart in its row */
  lump: number;
  /** how much of the rope it is. All of them together are 1. */
  part: number;
  /** 0: part of the rope, 1: a skill in the list */
  f: number;
}
export interface Paste {
  pill: HTMLElement;
  beads: Bead[];
  /** how much of the rope is out of the tube */
  out: number;
  /** no tube and no rope: they drip from behind the search */
  drip: boolean;
}
/** From here on the page itself shows a skill, first as wet as the rope. After DRY it is a skill like any other. */
export const SEEN = 0.72, WHOLE = 0.8, DRY = 1;

/** how far the ground under his feet is below the middle of the search, in heights of it */
export const BELOW = 1.9;
/** Where his hands are, from the middle of the search, as part of its length. The one at the back pushes what is in the tube
 *  to the front, and leaves it flat behind it. */
export const handAt = (side: -1 | 1, flat: number) => (side < 0 ? -0.21 : 0.28 - 0.15 * Math.min(1, Math.max(0, flat)));
/** how far the mouth of the tube sticks out, in pixels */
export const MOUTH = 16;

/**
 * The words of the chapter fade as it scrolls away downwards. He cannot fade, so he walks off, and back again. As long as
 * the search can be read, he holds it. `here`: how far he is still there, `free`: how far his hands have let go.
 */
export function leaving(pill: HTMLElement) {
  const words = parseFloat(pill.closest<HTMLElement>("[data-chapter]")?.style.getPropertyValue("--show") || "1");
  const here = Math.min(1, words / 0.4);
  return { words, here, free: Math.min(1, (1 - here) * 5) };
}
