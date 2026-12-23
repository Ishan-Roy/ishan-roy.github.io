import { BUSINESS_TONES, IT_TONES, RAMP } from "@/generated/palette";

/**
 * Pure functions that say where each of the 303 blocks belongs.
 * Units are blocks. Business stands at +z, IT at -z, and the bridge runs between them along z.
 */
const BUSINESS = 104;
const ARCH_SIDE = 13; // slices on each side of the keystone
const ARCH_WIDE = 3;
const ARCH = ARCH_SIDE * 2 * ARCH_WIDE;
const IT = 120;
export const COUNT = BUSINESS + IT + ARCH + 1; // 303
export const KEYSTONE = COUNT - 1;
/** The last block. Deep enough to carry a name on top, the one long face that stays in view once it is in place. */
const LAST: [number, number, number] = [3.32, 1.12, 1.1];
export const GAP = LAST[2] + 0.03;

export type Kind = "business" | "it" | "arch" | "keystone";
export interface Block {
  kind: Kind;
  p: [number, number, number];
  r: [number, number, number];
  s: [number, number, number];
  /** 0 at the business end, 1 at the IT end */
  t: number;
  /** order in which arch blocks are laid, from both banks to the middle */
  order: number;
}

/** Repeatable randomness, so every visitor gets the same model. */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const HALF = 7.3;
const RISE = 4.7;
const FOOT = 0.45;
export const archY = (z: number) => FOOT + RISE * (1 - (z / HALF) ** 2);
export const archTilt = (z: number) => Math.atan((2 * RISE * z) / HALF ** 2);

/** People and needs: uneven stacks, each turned its own way. */
function businessBank(rand: () => number): Block[] {
  const cells: { x: number; z: number; h: number }[] = [];
  for (let ix = 0; ix < 7; ix++)
    for (let iz = 0; iz < 6; iz++) {
      const x = ix - 3;
      const d = Math.hypot(x / 3.6, (iz - 2.5) / 3.1);
      if (d > 1.06) continue;
      const h = 1 + Math.round((1 - d) * 2.6 + rand() * 1.7);
      cells.push({ x: x * 1.12, z: 8.3 + iz * 1.12, h: Math.max(1, h) });
    }
  let total = cells.reduce((n, c) => n + c.h, 0);
  for (let i = 0; total !== BUSINESS; i = (i + 5) % cells.length) {
    const c = cells[i];
    if (total > BUSINESS && c.h > 1) (c.h--, total--);
    else if (total < BUSINESS && c.h < 5) (c.h++, total++);
  }
  return cells.flatMap((c) =>
    Array.from({ length: c.h }, (_, y): Block => ({
      kind: "business",
      p: [c.x + (rand() - 0.5) * 0.16, y + 0.5, c.z + (rand() - 0.5) * 0.16],
      r: [0, (rand() - 0.5) * 0.5, 0],
      s: [0.96, 1, 0.96],
      t: 0,
      order: 0,
    })),
  );
}

/** Systems: the same blocks, strictly in line, stepping up from the bridge. */
function itBank(): Block[] {
  const heights = [3, 4, 5, 6, 6];
  return heights.flatMap((h, row) =>
    Array.from({ length: 5 }, (_, ix) => ix).flatMap((ix) =>
      Array.from({ length: h }, (_, y): Block => ({
        kind: "it",
        p: [(ix - 2) * 1.08, y + 0.5, -8.3 - row * 1.08],
        r: [0, 0, 0],
        s: [1, 1, 1],
        t: 1,
        order: 0,
      })),
    ),
  );
}

function arch(): Block[] {
  const step = (HALF * 2 - GAP) / (ARCH_SIDE * 2);
  const out: Block[] = [];
  for (let i = -ARCH_SIDE; i <= ARCH_SIDE; i++) {
    if (i === 0) continue;
    const z = -Math.sign(i) * (GAP / 2 + (Math.abs(i) - 0.5) * step); // i < 0 is the business side
    const tilt = archTilt(z);
    for (let w = 0; w < ARCH_WIDE; w++)
      out.push({
        kind: "arch",
        p: [(w - 1) * 1.1, archY(z), z],
        r: [tilt, 0, 0],
        s: [1.04, 1, (step / Math.cos(tilt)) * 0.94],
        t: (i + ARCH_SIDE) / (ARCH_SIDE * 2),
        order: (ARCH_SIDE - Math.abs(i)) * ARCH_WIDE + w,
      });
  }
  return out;
}

export const KEYSTONE_SLOT: [number, number, number] = [0, archY(0), 0];
export const KEYSTONE_WAIT: [number, number, number] = [0, archY(0) + 1.9, 0];

export function bridge(): Block[] {
  const blocks = [
    ...businessBank(rng(11)),
    ...itBank(),
    ...arch(),
    { kind: "keystone", p: KEYSTONE_SLOT, r: [0, 0, 0], s: LAST, t: 0.5, order: ARCH } satisfies Block,
  ];
  return blocks;
}

// ---- colour ---------------------------------------------------------------------------------------------
/** The colour of every block. It never changes: only where the block stands does. */
export function tones(blocks: Block[]): string[] {
  const rand = rng(29);
  const pick = (from: readonly string[], weights: number[]) => {
    let r = rand();
    for (let i = 0; i < weights.length; i++) if ((r -= weights[i]) < 0) return from[i];
    return from[0];
  };
  return blocks.map((b) =>
    b.kind === "business" ? pick(BUSINESS_TONES, [0.34, 0.12, 0.22, 0.2, 0.12])
    : b.kind === "it" ? pick(IT_TONES, [0.3, 0.26, 0.2, 0.16, 0.08])
    : b.kind === "arch" ? RAMP[Math.round(b.t * (RAMP.length - 1))]
    : "#ffffff",
  );
}

// ---- the story: one arrangement per step of the page ------------------------------------------------------
type Three = [number, number, number];
export interface Spot {
  p: Three;
  s: Three;
  r?: Three;
}
/** The steps in page order. Scrolling moves through them; the numbers between two steps are on the way. */
export const AT = {
  bridge: 0,
  skyline: 1,
  words: 2,
  one: 3,
  two: 4,
  seven: 5,
  pairs: 6,
  shared: 7,
  scatter: 8,
  alike: 9,
  orders: 10,
  sorted: 11,
  round: 12,
  shelf: 13,
  banks: 14,
  path: 15,
  end: 16,
} as const;
export const STEPS = 17;
export type StepName = keyof typeof AT;

const UNIT: Three = [1, 1, 1];
const rest = (blocks: Block[]) => blocks.map((_, i) => i).filter((i) => i !== KEYSTONE);
const byColour = (blocks: Block[]) => rest(blocks).sort((a, b) => blocks[a].t - blocks[b].t || a - b);
function shuffled<T>(list: readonly T[], seed: number): T[] {
  const out = [...list];
  const rand = rng(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/** Shares `n` out over `k` as evenly as it goes. */
const shares = (n: number, k: number) => Array.from({ length: k }, (_, i) => Math.floor(((i + 1) * n) / k) - Math.floor((i * n) / k));

// The visitor looks along this diagonal, so anything laid across it runs level over the screen. Business is on the left
// when seen from the business bank, and on the right from the other one.
const D = Math.SQRT1_2;
const across = (u: number, y: number, v: number): Three => [u * D + v * D, y, -u * D + v * D];
const TURNED: Three = [0, Math.PI / 4, 0];

/** Fills a box of the given footprint from the ground up. */
function stack(n: number, wide: number, deep: number, x: number, z: number, gap = 1.04): Three[] {
  return Array.from({ length: n }, (_, i) => [
    x + ((i % wide) - (wide - 1) / 2) * gap,
    Math.floor(i / (wide * deep)) + 0.5,
    z + ((Math.floor(i / wide) % deep) - (deep - 1) / 2) * gap,
  ]);
}
function deal(groups: number[][], spots: Three[][], keystone: Three): Spot[] {
  const out: Spot[] = [];
  groups.forEach((g, k) => g.forEach((i, n) => (out[i] = { p: spots[k][n], s: UNIT })));
  out[KEYSTONE] = { p: keystone, s: UNIT };
  return out;
}

/** Everything in one line from business to IT: uneven on one side, a curve in the middle, straight steps on the other. */
export function skyline(blocks: Block[], narrow = false): Spot[] {
  const deep = narrow ? 3 : 2;
  const rand = rng(41);
  const order = byColour(blocks);
  const out: Spot[] = [];
  const parts = [BUSINESS, ARCH, IT].map((n, kind) => {
    const cols = Math.round(n / deep / (narrow ? 3.9 : 3));
    const want = Array.from({ length: cols }, (_, c) => {
      const t = (c + 0.5) / cols;
      return kind === 0 ? 1.4 + rand() * 3.6 : kind === 1 ? 1.4 + 3 * Math.sin(t * Math.PI) : 2 + (Math.floor(t * 4) % 2) * 2.4;
    });
    const scale = n / deep / want.reduce((a, b) => a + b, 0);
    const heights = want.map((h) => Math.max(1, Math.round(h * scale)));
    // Rounding leaves a few over: they go on, or come off, one row at a time.
    let left = n - heights.reduce((a, b) => a + b, 0) * deep;
    for (let c = 0; Math.abs(left) >= deep; c = (c + 3) % cols) {
      if (left > 0) (heights[c]++, (left -= deep));
      else if (heights[c] > 1) (heights[c]--, (left += deep));
    }
    const cells: { c: number; y: number; v: number }[] = [];
    heights.forEach((h, c) => {
      for (let y = 0; y < h; y++) for (let v = 0; v < deep; v++) cells.push({ c, y, v });
    });
    for (let k = 0; k < left; k++) cells.push({ c: k, y: heights[k], v: deep - 1 });
    return { cols, cells: cells.slice(0, n) };
  });
  const wide = parts.reduce((n, p) => n + p.cols, 0);
  let from = 0, first = 0;
  parts.forEach(({ cols, cells }) => {
    cells.forEach((cell, n) => {
      out[order[first + n]] = { p: across((from + cell.c - (wide - 1) / 2) * 1.05, cell.y + 0.5, (cell.v - (deep - 1) / 2) * 1.05), s: UNIT, r: TURNED };
    });
    from += cols;
    first += cells.length;
  });
  out[KEYSTONE] = { p: across(((wide - 1) / 2) * 1.05 + 2.2, 0.5, 0), s: UNIT, r: TURNED };
  return out;
}

/** One wall with a question on either side: business reads WHY, and from the IT bank the same wall reads HOW. */
const LETTERS: Record<string, string[]> = {
  W: ["1...1", "1...1", "1...1", "1.1.1", "1.1.1", "1.1.1", ".1.1."],
  H: ["1...1", "1...1", "1...1", "11111", "1...1", "1...1", "1...1"],
  Y: ["1...1", "1...1", ".1.1.", "..1..", "..1..", "..1..", "..1.."],
  O: [".111.", "1...1", "1...1", "1...1", "1...1", "1...1", ".111."],
};
/** The cells of a word, as [column, row from the bottom, which letter]. */
const spell = (word: string) =>
  [...word].flatMap((letter, k) => LETTERS[letter].flatMap((line, y) => [...line].flatMap((on, x) => (on === "1" ? [[k * 6 + x, 6 - y, k]] : []))));
const WALL = { wide: 19, high: 9, turn: 0.3 };
/** Which letter each block belongs to: 0 to 2 for WHY, 3 to 5 for HOW, -1 for the wall itself. */
export const letterOf: number[] = [];
export function words(blocks: Block[]): Spot[] {
  const yaw = Math.PI / 4 - WALL.turn; // a little aside, so the letters show their depth
  const at = (u: number, y: number, v: number): Spot => ({
    p: [(u * Math.cos(yaw) + v * Math.sin(yaw)) * 1.02, y * 1.02 + 0.5, (-u * Math.sin(yaw) + v * Math.cos(yaw)) * 1.02],
    s: UNIT,
    r: [0, yaw, 0],
  });
  const group = alikeOf(blocks);
  const left = byColour(blocks);
  /** Takes the blocks that fit best, from the first group named to the last. */
  const take = (n: number, ...wanted: number[]) => {
    const got = wanted.flatMap((g) => left.filter((i) => group[i] === g)).slice(0, n);
    got.forEach((i) => left.splice(left.indexOf(i), 1));
    return got;
  };
  const out: Spot[] = [];
  letterOf.length = 0;
  blocks.forEach((_, i) => (letterOf[i] = -1));
  const middle = (WALL.wide - 1) / 2;
  const why = spell("WHY"), how = spell("HOW");
  take(how.length, 1, 0).forEach((i, n) => {
    out[i] = at(-(how[n][0] + 1 - middle), how[n][1] + 1, -1);
    letterOf[i] = how[n][2] + 3;
  });
  // There is pale blue enough for two letters. The third is made of the sand at the far end of the bridge.
  const last = why.filter((cell) => cell[2] === 2).length;
  const pale = left.filter((i) => group[i] === 3).slice(0, why.length - last);
  const sand = left.filter((i) => group[i] === 2).slice(-last);
  [...pale, ...sand].forEach((i, n) => {
    left.splice(left.indexOf(i), 1);
    out[i] = at(why[n][0] + 1 - middle, why[n][1] + 1, 1);
    letterOf[i] = why[n][2];
  });
  // A dark frame, and inside it the blue that pale letters stand out on, whichever side they are read from.
  const cells = Array.from({ length: WALL.wide * WALL.high }, (_, n) => [Math.floor(n / WALL.high), n % WALL.high]);
  const edge = ([x, y]: number[]) => x === 0 || y === 0 || x === WALL.wide - 1 || y === WALL.high - 1;
  const frame = cells.filter(edge), board = cells.filter((c) => !edge(c));
  take(frame.length, 0, 1, 2).forEach((i, n) => (out[i] = at(frame[n][0] - middle, frame[n][1], 0)));
  const blue = left.filter((i) => group[i] === 4);
  const teal = left.filter((i) => group[i] === 2).slice(0, board.length - blue.length);
  [...teal, ...blue].forEach((i, n) => {
    left.splice(left.indexOf(i), 1);
    out[i] = at(board[n][0] - middle, board[n][1], 0);
  });
  // The rest is its foot: coffee under the blue letters, blue and green under the coffee ones, so no letter runs into it.
  const long = Math.ceil(left.length / 2);
  left.reverse().forEach((i, n) => (out[i] = at((n < long ? n : n - long) - (long - 1) / 2, 0, n < long ? 1 : -1)));
  out[KEYSTONE] = at(0, WALL.high, 0);
  return out;
}

/** The way here: six places in the order they came, from the IT bank to the business bank. Order only, never a scale. */
export const PLACES = 6;
const FLOORS = [2, 2, 3, 3, 3, 4];
const TILES = 6;
export const placeCentre = (k: number): [number, number] => [k % 2 ? 2.3 : -2.3, (k - (PLACES - 1) / 2) * 6.4];
/** The white block stands on one of the places. */
export const standAt = (k: number): Three => [placeCentre(k)[0], FLOORS[k] + 0.5, placeCentre(k)[1]];
export const placeOf: number[] = [];
export function path(blocks: Block[], stand = PLACES - 1): Spot[] {
  const order = byColour(blocks).reverse();
  const out: Spot[] = [];
  let from = 0;
  FLOORS.forEach((floors, k) => {
    const [x, z] = placeCentre(k);
    stack(floors * 16, 4, 4, x, z).forEach((p) => {
      placeOf[order[from]] = k;
      out[order[from++]] = { p, s: UNIT };
    });
    if (k === PLACES - 1) return;
    const [nx, nz] = placeCentre(k + 1);
    for (let i = 0; i < TILES; i++) {
      const f = i < TILES / 2 ? 0.36 : 0.64;
      placeOf[order[from]] = -1;
      out[order[from++]] = { p: [x + (nx - x) * f + ((i % 3) - 1) * 1.04, 0.25, (z + nz) / 2 + (i < TILES / 2 ? -0.54 : 0.54)], s: [1, 0.5, 1] };
    }
  });
  placeOf[KEYSTONE] = -1;
  out[KEYSTONE] = { p: standAt(stand), s: UNIT };
  return out;
}

/** Domains 0 to 3 are daily care, 4 to 6 the back office. */
export const DOMAINS = 7;
const CARE = 4;
/**
 * Which domain each block ends up in. Blocks are dealt in colour order, from the business end to the IT end,
 * so what was mixed up in one system comes out sorted. The keystone belongs to none (-1).
 */
export function domainOf(blocks: Block[]): number[] {
  const order = byColour(blocks);
  const out = new Array<number>(blocks.length).fill(-1);
  order.forEach((i, rank) => (out[i] = Math.floor((rank * DOMAINS) / order.length)));
  return out;
}
export function domainCentre(k: number): [number, number] {
  const a = ((k - (CARE - 1) / 2) * Math.PI * 2) / DOMAINS;
  return [Math.sin(a) * 7.2, Math.cos(a) * 7.2];
}
/** One system, two parts, seven domains. */
export function split(blocks: Block[]): [Spot[], Spot[], Spot[]] {
  const domain = domainOf(blocks);
  const all = rest(blocks);
  const care = all.filter((i) => domain[i] < CARE);
  const office = all.filter((i) => domain[i] >= CARE);
  const each = Array.from({ length: DOMAINS }, (_, k) => all.filter((i) => domain[i] === k));
  return [
    deal([shuffled(all, 5)], [stack(all.length, 7, 6, 0, 0)], [0, 7.5, 0.52]),
    deal([care, office], [stack(care.length, 6, 5, 0, 4.6), stack(office.length, 5, 5, 0, -4.6)], [0, 0.5, 0]),
    deal(each, each.map((g, k) => stack(g.length, 4, 4, ...domainCentre(k))), [0, 0.5, 0]),
  ];
}

/** The thesis: products joined in pairs, or each joined once to a shared record. */
export const PRODUCTS = 6;
export const linksFor = (n: number) => (n * (n - 1)) / 2;
const RING = 8.6;
const WIRES = 182; // blocks that become links; the others are the products themselves
export function records(blocks: Block[], n: number): [Spot[], Spot[]] {
  const pairs: [number, number][] = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) pairs.push([a, b]);
  const each = Math.floor(WIRES / pairs.length);
  const wires = each * pairs.length;

  // Every product keeps its own colours; the links are made of a bit of everything.
  const order = byColour(blocks);
  const size = shares(order.length - wires, n);
  const own: number[][] = [];
  const loose: number[] = [];
  shares(order.length, n).reduce((from, span, k) => {
    own.push(order.slice(from, from + size[k]));
    loose.push(...order.slice(from + size[k], from + span));
    return from + span;
  }, 0);
  const wire = shuffled(loose, 17);

  const where = (k: number): [number, number] => {
    const a = ((k + 0.5) / n) * Math.PI * 2;
    return [Math.sin(a) * RING, Math.cos(a) * RING];
  };
  const side = size[0] > 16 ? 3 : 2;
  const apart: Spot[] = [];
  own.forEach((g, k) => stack(g.length, side, side, ...where(k)).forEach((p, i) => (apart[g[i]] = { p, s: UNIT })));
  const joined = [...apart];

  const lanes = each > 40 ? 3 : each > 20 ? 2 : 1;
  const run = Math.ceil(each / lanes);
  const trim = side * 0.52 + 0.35;
  let crossing = 0;
  const crossings = pairs.length - n;
  pairs.forEach(([a, b], w) => {
    const [ax, az] = where(a), [bx, bz] = where(b);
    const long = Math.hypot(bx - ax, bz - az);
    const ux = (bx - ax) / long, uz = (bz - az) / long;
    const next = b - a === 1 || b - a === n - 1;
    const lift = next ? 0 : 1 + (4 * crossing++) / Math.max(1, crossings);
    const free = long - trim * 2;
    for (let i = 0; i < each; i++) {
      const t = (Math.floor(i / lanes) + 0.5) / run;
      const aside = ((i % lanes) - (lanes - 1) / 2) * 0.44;
      const slope = (lift * 4 * (1 - 2 * t)) / free;
      apart[wire[w * each + i]] = {
        p: [ax + ux * (trim + free * t) - uz * aside, 0.3 + lift * 4 * t * (1 - t), az + uz * (trim + free * t) + ux * aside],
        s: [0.36, 0.36, (free / run) * 0.8 * Math.hypot(1, slope)],
        r: [-Math.atan(slope), Math.atan2(ux, uz), 0],
      };
    }
  });
  apart[KEYSTONE] = { p: [0, 0.5, 0], s: UNIT };

  const HUB = 5, SPOKE = 7;
  const near = (HUB / 2) * 1.04 + 0.25, reach = RING - trim - near;
  for (let k = 0; k < n; k++) {
    const [x, z] = where(k);
    const ux = x / RING, uz = z / RING;
    for (let i = 0; i < SPOKE; i++) {
      const at = near + (reach * (i + 0.5)) / SPOKE;
      joined[wire[k * SPOKE + i]] = { p: [ux * at, 0.3, uz * at], s: [0.62, 0.5, (reach / SPOKE) * 0.8], r: [0, Math.atan2(ux, uz), 0] };
    }
  }
  const hub = wire.slice(n * SPOKE);
  stack(hub.length, HUB, HUB, 0, 0).forEach((p, i) => (joined[hub[i]] = { p, s: UNIT }));
  joined[KEYSTONE] = { p: [0, Math.ceil(hub.length / HUB ** 2) + 0.5, 0], s: UNIT };
  return [apart, joined];
}

/** PersonaMap: blocks that look alike belong together: dark coffee, pale coffee, the bridge, pale blue, dark blue. The keystone belongs to none (-1). */
export const ALIKE = 5;
export function alikeOf(blocks: Block[]): number[] {
  const colour = tones(blocks);
  const paleB: string[] = [BUSINESS_TONES[1], BUSINESS_TONES[2]];
  const paleI: string[] = [IT_TONES[1], IT_TONES[2]];
  return blocks.map((b, i) =>
    b.kind === "keystone" ? -1 : b.kind === "arch" ? 2 : b.kind === "business" ? (paleB.includes(colour[i]) ? 3 : 4) : paleI.includes(colour[i]) ? 1 : 0,
  );
}
export function alikeCentre(k: number): [number, number] {
  const a = ((k + 0.25) / ALIKE) * Math.PI * 2;
  return [Math.sin(a) * 7.6, Math.cos(a) * 7.6];
}
export function people(blocks: Block[]): [Spot[], Spot[]] {
  const group = alikeOf(blocks);
  const rand = rng(63);
  const loose: Spot[] = [];
  shuffled(rest(blocks), 9).forEach((i, n) => {
    const a = n * 2.39996, d = 0.82 * Math.sqrt(n + 1.6);
    loose[i] = { p: [Math.sin(a) * d + (rand() - 0.5) * 0.12, 0.5, Math.cos(a) * d + (rand() - 0.5) * 0.12], s: UNIT, r: [0, (rand() - 0.5) * 0.7, 0] };
  });
  loose[KEYSTONE] = { p: [0, 0.5, 0], s: UNIT };

  // A heap: the lowest layer widest, all of it round the middle of its group.
  const cells = Array.from({ length: 121 }, (_, i): [number, number] => [(i % 11) - 5, Math.floor(i / 11) - 5]).sort((a, b) => Math.hypot(...a) - Math.hypot(...b) || a[0] - b[0] || a[1] - b[1]);
  const gathered: Spot[] = [];
  for (let k = 0; k < ALIKE; k++) {
    const g = rest(blocks).filter((i) => group[i] === k);
    const [x, z] = alikeCentre(k);
    let layer = 0, left = g.length, wide = Math.ceil(g.length * 0.5), at = 0;
    while (left > 0) {
      const n = Math.min(left, wide);
      for (let i = 0; i < n; i++) gathered[g[at++]] = { p: [x + cells[i][0] * 1.04, layer + 0.5, z + cells[i][1] * 1.04], s: UNIT };
      left -= n;
      layer++;
      wide = Math.max(1, Math.ceil(wide * 0.58));
    }
  }
  gathered[KEYSTONE] = { p: [0, 0.5, 0], s: UNIT };
  return [loose, gathered];
}

/** Logistics: every block, the white one too, is one of 303 orders. 248 arrived on time. */
export const LATE = 55;
export function lateOrders(blocks: Block[]): boolean[] {
  const group = alikeOf(blocks);
  const dark = rest(blocks).filter((i) => group[i] === 0);
  const pale = rest(blocks).filter((i) => group[i] === 1);
  const late = new Set([...dark, ...pale].slice(0, LATE));
  return blocks.map((_, i) => late.has(i));
}
export function orders(blocks: Block[]): [Spot[], Spot[]] {
  const late = lateOrders(blocks);
  const tile = (p: Three): Spot => ({ p: [p[0], 0.3, p[2]], s: [1, 0.6, 1] });
  const field = stack(304, 19, 16, 0, 0, 1.12);
  const all: Spot[] = [];
  [...shuffled(rest(blocks), 23), KEYSTONE].forEach((i, n) => (all[i] = tile(field[n])));

  const sorted: Spot[] = [];
  const good = byColour(blocks).filter((i) => !late[i]);
  const fine = stack(248, 15, 17, 0, 0, 1.12);
  const bad = stack(LATE, 5, 11, 0, 0, 1.12);
  [...good, KEYSTONE].forEach((i, n) => (sorted[i] = tile([fine[n][0] - 3.6, 0, fine[n][2]])));
  rest(blocks).filter((i) => late[i]).forEach((i, n) => (sorted[i] = { p: [bad[n][0] + 9.8, 0.5, bad[n][2]], s: UNIT }));
  return [all, sorted];
}
/** Where the two counts hang: beside their field, never on it. Seen from [business, IT]. */
export const ORDER_TAGS: Record<"fine" | "late", [Three, Three]> = {
  fine: [[-12.2, 1, -9.8], [5, 1, 9.8]],
  late: [[12, 1.4, -7.8], [14.8, 1, -1.5]],
};

/** Zwolle: one case in the middle, and round it as many piles as there are groups, KPIs or risks. */
export const COUNTS = [5, 4, 6] as const;
export function round(blocks: Block[], n: number): Spot[] {
  const order = byColour(blocks);
  const arch = order.filter((i) => blocks[i].kind === "arch");
  const others = order.filter((i) => blocks[i].kind !== "arch");
  // The case itself is made of the bridge's colours: it is what everybody has to agree on.
  const core = [...arch, ...others.splice(Math.floor(others.length / 2) - 6, 12)];
  const out: Spot[] = [];
  let at = 0;
  [6, 5, 4, 3, 2].forEach((w, y) =>
    stack(w * w, w, w, 0, 0).forEach(([x, , z]) => (out[core[at++]] = { p: [x, y + 0.5, z], s: UNIT })),
  );
  let from = 0;
  shares(others.length, n).forEach((size, k) => {
    const a = ((k + 0.5) / n) * Math.PI * 2;
    stack(size, 3, 3, Math.sin(a) * 8.4, Math.cos(a) * 8.4).forEach((p, i) => (out[others[from + i]] = { p, s: UNIT }));
    from += size;
  });
  out[KEYSTONE] = { p: [0, 5.5, 0], s: UNIT };
  return out;
}
/** Which pile a block stands in, for pointing at it. */
export function pileOf(blocks: Block[], n: number): number[] {
  return round(blocks, n).map(({ p }) => {
    if (Math.hypot(p[0], p[2]) < 5) return -1;
    const a = (Math.atan2(p[0], p[2]) + Math.PI * 2) % (Math.PI * 2);
    return Math.min(n - 1, Math.floor((a / (Math.PI * 2)) * n));
  });
}

/** A long, low shelf across the screen. */
export function shelf(blocks: Block[], narrow = false): Spot[] {
  const deep = 2, high = narrow ? 3 : 2;
  const cols = Math.ceil(302 / deep / high);
  const out: Spot[] = [];
  byColour(blocks).forEach((i, n) => {
    const c = Math.floor(n / deep / high), y = Math.floor(n / deep) % high, v = n % deep;
    out[i] = { p: across((c - (cols - 1) / 2) * 1.03, y + 0.5, (v - 0.5) * 1.03), s: UNIT, r: TURNED };
  });
  out[KEYSTONE] = { p: across(((cols - 1) / 2) * 1.03, high + 0.5, -0.5), s: UNIT, r: TURNED };
  return out;
}

/** The two banks side by side, each with its half of the bridge still in a pile. */
export function banks(blocks: Block[], apart = 13): Spot[] {
  const out: Spot[] = [];
  const left = across(-apart, 0, 0), right = across(apart, 0, 0);
  const pile = [0, 0];
  blocks.forEach((b, i) => {
    const it = b.t > 0.5;
    const c = it ? right : left;
    if (b.kind === "arch") {
      const n = pile[it ? 1 : 0]++;
      const [x, y, z] = stack(39, 4, 3, 0, 0)[n];
      const [dx, , dz] = across(it ? -6.4 : 6.4, 0, 1.2);
      out[i] = { p: [c[0] + dx + x, y, c[2] + dz + z], s: UNIT };
    } else if (b.kind !== "keystone") {
      const mid = it ? -10.46 : 11.1;
      out[i] = { p: [c[0] + b.p[0], b.p[1], c[2] + b.p[2] - mid], s: b.s, r: b.r };
    }
  });
  out[KEYSTONE] = { p: [0, LAST[1] / 2, 0], s: LAST, r: TURNED };
  return out;
}

/** The whole bridge, waiting for its last block again. */
export const asSpots = (blocks: Block[]): Spot[] => blocks.map((b, i) => ({ p: i === KEYSTONE ? KEYSTONE_WAIT : b.p, s: b.s, r: b.r }));

export function story(blocks: Block[], narrow = false): Spot[][] {
  const [one, two, seven] = split(blocks);
  const [pairs, shared] = records(blocks, PRODUCTS);
  const [scatter, alike] = people(blocks);
  const [all, sorted] = orders(blocks);
  const end = asSpots(blocks);
  return [end, skyline(blocks, narrow), words(blocks), one, two, seven, pairs, shared, scatter, alike, all, sorted, round(blocks, COUNTS[0]), shelf(blocks, narrow), banks(blocks, narrow ? 11 : 13), path(blocks), end];
}
