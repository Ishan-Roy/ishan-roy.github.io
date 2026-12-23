import { describe, expect, it } from "vitest";
import * as content from "@/content/site";
import { alikeOf, ALIKE, AT, bridge, COUNT, COUNTS, domainOf, KEYSTONE, LATE, lateOrders, linksFor, pileOf, PRODUCTS, records, round, STEPS, story, type Spot } from "./layouts";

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
  it("makes seven domains of about equal size", () => {
    const sizes = Array(7).fill(0);
    domainOf(blocks).forEach((d) => d >= 0 && sizes[d]++);
    expect(Math.min(...sizes)).toBeGreaterThan(42);
    expect(content.topicus.domains).toHaveLength(sizes.length);
  });
  it("needs 15 links for 6 products, or 6 with a shared record", () => {
    expect(linksFor(6)).toBe(15);
    for (let n = PRODUCTS.min; n <= PRODUCTS.max; n++) {
      const [apart, joined] = records(blocks, n);
      whole(apart);
      whole(joined);
      expect(clear(apart)).toBe(true);
      expect(clear(joined)).toBe(true);
      // Every link gets the same number of blocks, so the count on screen is the count in the text.
      expect(apart.filter((s) => s.s[0] < 0.5).length % linksFor(n)).toBe(0);
      expect(joined.filter((s) => s.s[0] < 0.9)).toHaveLength(n * 7);
    }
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
