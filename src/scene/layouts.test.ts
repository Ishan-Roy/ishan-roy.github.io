import { describe, expect, it } from "vitest";
import * as content from "@/content/site";
import { alikeOf, ALIKE, AT, bridge, COUNT, COUNTS, domainOf, KEYSTONE, LATE, lateOrders, letterOf, linksFor, path, pileOf, placeOf, PLACES, PRODUCTS, records, round, standAt, STEPS, story, words, type Spot } from "./layouts";

const blocks = bridge();
/** Nobody stands inside anybody else. Links are thin and may cross close by, so only whole blocks are compared. */
function clear(spots: Spot[]) {
  const whole = spots.filter((s) => s.s[0] >= 0.9 && s.s[2] >= 0.9);
  for (let i = 0; i < whole.length; i++)
    for (let j = i + 1; j < whole.length; j++) {
      const [a, b] = [whole[i], whole[j]];
      const flat = Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]);
      if (flat < 0.86 && Math.abs(a.p[1] - b.p[1]) < ((a.s[1] + b.s[1]) / 2) * 0.9) return false;
    }
  return true;
}
function whole(spots: Spot[]) {
  expect(spots).toHaveLength(COUNT);
  for (let i = 0; i < COUNT; i++) {
    expect(spots[i], `block ${i}`).toBeDefined();
    expect([...spots[i].p, ...spots[i].s, ...(spots[i].r ?? [])].every(Number.isFinite)).toBe(true);
    expect(spots[i].p[1]).toBeGreaterThan(0);
    expect(Math.min(...spots[i].s)).toBeGreaterThan(0);
  }
}

describe("bridge layout", () => {
  it("uses exactly 303 blocks", () => expect(blocks).toHaveLength(303));
  it("agrees with its own count", () => expect(COUNT).toBe(303));
  it("keeps the keystone last", () => expect(blocks[KEYSTONE].kind).toBe("keystone"));
  it("is the same for every visitor", () => expect(bridge()).toEqual(blocks));
  it("leaves a gap that the last block just fills", () => {
    const edges = blocks.filter((b) => b.kind === "arch").map((b) => Math.abs(b.p[2]) - (b.s[2] * Math.cos(b.r[0])) / 2);
    const room = Math.min(...edges) - blocks[KEYSTONE].s[2] / 2;
    expect(room).toBeGreaterThan(0);
    expect(room).toBeLessThan(0.06);
  });
});

describe.each([false, true])("the story, narrow: %s", (narrow) => {
  const steps = story(blocks, narrow);
  it("has one arrangement per step", () => {
    expect(steps).toHaveLength(STEPS);
    expect(Object.keys(AT)).toHaveLength(STEPS);
  });
  it.each(Object.entries(AT))("%s uses every block once, in its own place", (name, k) => {
    whole(steps[k]);
    if (name !== "bridge" && name !== "end") expect(clear(steps[k])).toBe(true);
  });
});

describe("the numbers told by blocks", () => {
  it("divides one system into parts of about equal size", () => {
    const sizes = Array(7).fill(0);
    domainOf(blocks).forEach((d) => d >= 0 && sizes[d]++);
    expect(Math.min(...sizes)).toBeGreaterThan(42);
  });
  it("needs 15 links for 6 products, or 6 with a shared record", () => {
    expect(linksFor(6)).toBe(15);
    const [apart, joined] = records(blocks, PRODUCTS);
    whole(apart);
    whole(joined);
    expect(clear(apart)).toBe(true);
    expect(clear(joined)).toBe(true);
    // Every link gets the same number of blocks, so the count on screen is the count in the text.
    expect(apart.filter((s) => s.s[0] < 0.5).length % linksFor(PRODUCTS)).toBe(0);
    expect(joined.filter((s) => s.s[0] < 0.9)).toHaveLength(PRODUCTS * 7);
  });
  it("sorts 303 orders into 248 on time and 55 late", () => {
    const late = lateOrders(blocks);
    expect(late.filter(Boolean)).toHaveLength(LATE);
    expect(late.filter((x) => !x)).toHaveLength(248);
    const sorted = story(blocks)[AT.sorted];
    expect(sorted.filter((s) => s.p[0] > 6)).toHaveLength(55);
  });
  it("puts blocks that look alike together", () => {
    const sizes = Array(ALIKE).fill(0);
    alikeOf(blocks).forEach((g) => g >= 0 && sizes[g]++);
    expect(sizes.reduce((a, b) => a + b, 0)).toBe(302);
    expect(Math.min(...sizes)).toBeGreaterThan(25);
  });
  it.each(COUNTS)("stands %i piles round one case", (n) => {
    const spots = round(blocks, n);
    whole(spots);
    expect(clear(spots)).toBe(true);
    expect(new Set(pileOf(blocks, n).filter((k) => k >= 0)).size).toBe(n);
  });
});

describe("the wall", () => {
  const spots = words(blocks);
  it("spells three letters on either side", () => {
    const cells = Array(6).fill(0);
    letterOf.forEach((k) => k >= 0 && cells[k]++);
    expect(cells).toEqual([17, 17, 10, 17, 16, 17]);
  });
  it("has no holes and nothing stands twice in one cell", () => {
    const yaw = spots[KEYSTONE].r![1];
    const cells = spots
      .map((s) => [s.p[0] * Math.cos(yaw) - s.p[2] * Math.sin(yaw), s.p[1] - 0.5, s.p[0] * Math.sin(yaw) + s.p[2] * Math.cos(yaw)].map((v) => Math.round(v / 1.02)))
      .filter(([, y, v]) => v === 0 && y < 9);
    expect(new Set(cells.map(String)).size).toBe(19 * 9);
    expect(cells).toHaveLength(19 * 9);
  });
  it("faces business with WHY and IT with HOW", () => {
    const front = (i: number) => spots[i].p[0] * Math.sin(spots[i].r![1]) + spots[i].p[2] * Math.cos(spots[i].r![1]);
    letterOf.forEach((k, i) => k >= 0 && expect(Math.sign(front(i))).toBe(k < 3 ? 1 : -1));
  });
});
describe("the way here", () => {
  it("has as many places as the page tells of", () => expect(content.way.places).toHaveLength(PLACES));
  it.each(Array.from({ length: PLACES }, (_, k) => k))("has room for the white block on place %i", (k) => {
    const spots = path(blocks, k);
    whole(spots);
    expect(clear(spots)).toBe(true);
    expect(spots[KEYSTONE].p).toEqual(standAt(k));
    expect(Math.max(...spots.filter((_, i) => placeOf[i] === k).map((s) => s.p[1]))).toBe(standAt(k)[1] - 1);
  });
});
describe("the two banks", () => {
  it.each([false, true])("leave a gap for the white block, narrow: %s", (narrow) => {
    const spots = story(blocks, narrow)[AT.banks];
    const near = spots.filter((_, i) => i !== KEYSTONE).map((s) => Math.hypot(s.p[0], s.p[2]));
    expect(Math.min(...near)).toBeGreaterThan(2);
  });
});

/** Finds every text on the site, however deep it sits. */
function texts(node: unknown, path: string, out: [string, Record<string, unknown>][] = []) {
  if (node && typeof node === "object") {
    if ("business" in node || "it" in node) out.push([path, node as Record<string, unknown>]);
    else for (const [k, v] of Object.entries(node)) texts(v, `${path}.${k}`, out);
  }
  return out;
}
describe("copy", () => {
  const all = texts(content, "site");
  it("is found", () => expect(all.length).toBeGreaterThan(15));
  it.each(all)("%s exists for both sides", (_, text) => {
    for (const side of ["business", "it"]) {
      expect(typeof text[side]).toBe("string");
      expect((text[side] as string).trim()).not.toBe("");
    }
  });
});
