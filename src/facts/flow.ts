/**
 * The two movements between the full site and the facts, in window pixels. The page colour (in a shader), the blocks and
 * the words all follow these same lines, so they move as one. The shader in hole.ts repeats both: change them together.
 */
export interface Mouth {
  /** the middle of the hole: the button in the header */
  x: number;
  y: number;
  /** how far from the hole things start to whirl */
  core: number;
  /** how far away the furthest corner of the window is, in the plane of the disc */
  reach: number;
  /** the same, as the lava flows */
  far: number;
  /** how far the disc of gas reaches once the hole has opened */
  rim: number;
}
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => (x = clamp((x - a) / (b - a))) * x * (3 - 2 * x);

export function mouthAt(x: number, y: number, w: number, h: number): Mouth {
  const corners = [[0, 0], [w, 0], [0, h], [w, h]].map(([cx, cy]) => [cx - x, cy - y]);
  // how strongly the plane is felt depends on the size of the window, so that comes first
  const size = core(Math.max(...corners.map(([dx, dy]) => Math.hypot(dx, dy))));
  return { x, y, core: size, reach: Math.max(...corners.map(([dx, dy]) => Math.hypot(...above(dx, dy, size)))), far: Math.max(...corners.map(([dx, dy]) => run(dx, dy))), rim: Math.min(78, w * 0.17) };
}

/* ---------- the plane of the disc ---------- */
/** The gas round the hole is seen from just above its plane, and its right side lies higher. In radians. */
export const TILT = 0.16;
export const ROLL = 0.3;
/** So close to the hole a circle looks like this narrow an ellipse. Far away the plane is that of the window. */
export const NARROW = 0.2;
/** How far it reaches, next to the size of the whirl. */
export const SWAY = 2;
const [COS, SIN] = [Math.cos(ROLL), Math.sin(ROLL)];
const narrow = (r2: number, c2: number) => Math.sqrt((r2 + NARROW ** 2 * c2) / (r2 + c2));

/** A place in the window, as seen from right above the disc. */
export function above(dx: number, dy: number, size: number): [number, number] {
  const x = dx * COS - dy * SIN, y = dx * SIN + dy * COS;
  const c2 = (size * SWAY) ** 2, k2 = NARROW ** 2;
  const b = k2 * c2 - x * x - y * y;
  const r2 = (Math.sqrt(b * b + 4 * c2 * (k2 * x * x + y * y)) - b) / 2;
  return [x, y / narrow(r2, c2)];
}
/** And back. */
export function seen(x: number, y: number, size: number): [number, number] {
  const flat = y * narrow(x * x + y * y, (size * SWAY) ** 2);
  return [x * COS + flat * SIN, flat * COS - x * SIN];
}

/* ---------- in: water running into a hole ---------- */
/** 1 would pull everything equally fast, 2 is real water: slow far away, faster and faster close by. */
export const SINK = 1.5;
/** Close to the hole everything whirls; further out it only bends. */
export const WHIRL = 1.35;
export const BEND = 0.2;
export const core = (reach: number) => Math.min(150, reach * 0.13);

export interface Place {
  /** from the hole */
  x: number;
  y: number;
  /** how far it still has to go, and how far it had to go at first, in the plane of the disc */
  r: number;
  r0: number;
  /** how far it has gone round */
  turn: number;
  /** which way it is moving, as an angle that never jumps */
  way: number;
  /** one end is pulled harder than the other: 0 far away, 1 where it falls in */
  torn: number;
}
/** Where something that started (dx, dy) from the hole has come to at p. null: it is in. */
export function sink(dx: number, dy: number, { reach, core: c }: Pick<Mouth, "reach" | "core">, p: number): Place | null {
  const [x0, y0] = above(dx, dy, c);
  const r0 = Math.max(1, Math.hypot(x0, y0));
  const left = r0 ** SINK - (reach * 1.02) ** SINK * p;
  if (left <= 0) return null;
  const r = left ** (1 / SINK);
  const whirl = (q: number) => Math.log(1 + (c / q) ** 2) / 2;
  const turn = -(WHIRL * (whirl(Math.max(r, 1)) - whirl(r0)) + BEND * (1 - r / r0));
  const cos = Math.cos(turn) * (r / r0), sin = Math.sin(turn) * (r / r0);
  const [x, y] = seen(x0 * cos - y0 * sin, x0 * sin + y0 * cos, c);
  // inwards and round, laid over like the plane it moves in
  const way = Math.atan2(y0, x0) + turn + Math.PI + Math.atan((WHIRL * c * c) / (r * r + c * c) + (BEND * r) / r0);
  const laid = Math.atan2(Math.sin(way) * narrow(r * r, (c * SWAY) ** 2), Math.cos(way)) + Math.round(way / (2 * Math.PI)) * 2 * Math.PI;
  return { x, y, r, r0, turn, way: laid - ROLL, torn: (1 - smooth(c * 0.5, c * 2.6, r)) * smooth(0, 0.3, 1 - r / r0) };
}

/** Things get smaller as the funnel gets narrower: neighbours stay apart, and a long word still fits through. */
export function fit(r: number, r0: number, half: number) {
  const f = r / Math.max(1, r0);
  return Math.min(1, f ** 0.8, Math.max(f, (r * 0.6) / half));
}

/* ---------- out: lava running down a mountain ---------- */
/** How long the lava takes to cool behind its edge, next to the 1 it takes to cover the window. */
export const COOL = 0.34;
/** Lava likes to go down, minds going sideways and hates going up. */
const run = (dx: number, dy: number) => Math.hypot(dx, dy * (dy > 0 ? 0.74 : 1.6));

/** When the edge of the lava comes past: 0 at the hole, below 1 everywhere in the window. */
export function arrive(dx: number, dy: number, far: number) {
  const d = run(dx, dy) / far;
  const a = Math.atan2(dy, dx);
  const fingers = 0.45 * Math.sin(9 * a + 1.6 * Math.sin(d * 5)) + 0.25 * Math.sin(17 * a - 2.3 + 2 * Math.sin(d * 8)) + 0.3 * Math.sin(dx / 97 + 1.6 * Math.sin(dy / 83));
  return Math.max(0, (d + 0.1 * fingers * smooth(0.02, 0.34, d) + 0.04) / 1.16);
}
/** Time since the edge came past, in the same measure. Below 0 it has not been here yet; from COOL on, all is as before. */
export const since = (dx: number, dy: number, far: number, q: number) => q * (1 + COOL) - arrive(dx, dy, far);
