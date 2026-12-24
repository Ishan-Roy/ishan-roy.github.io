import { describe, expect, it } from "vitest";
import { facts, factsMenu, menu, study, way } from "@/content/site";
import { chapters } from "@/scene/story";
import { above, arrive, COOL, fit, mouthAt, seen, since, sink } from "./flow";

const windows = [[1440, 900, 1358, 40], [390, 844, 300, 36], [1920, 1080, 1832, 40], [844, 390, 700, 36]] as const;

describe.each(windows)("a window of %i by %i", (w, h, x, y) => {
  const mouth = mouthAt(x, y, w, h);
  const places = Array.from({ length: 20 }, (_, i) => Array.from({ length: 20 }, (_, j) => [(w * i) / 19 - x, (h * j) / 19 - y])).flat();

  it("has moved nothing before it starts", () => {
    for (const [dx, dy] of places) {
      const to = sink(dx, dy, mouth, 0)!;
      expect(Math.hypot(to.x - dx, to.y - dy)).toBeLessThan(1);
      expect(Math.abs(to.turn)).toBeLessThan(0.001);
    }
  });
  it("has swallowed everything at the end", () => {
    for (const [dx, dy] of places) expect(sink(dx, dy, mouth, 1)).toBeNull();
  });
  it("only ever brings things closer, the nearest first", () => {
    for (const [dx, dy] of places) {
      let before = Infinity;
      for (let p = 0; p <= 1; p += 0.1) {
        const r = sink(dx, dy, mouth, p)?.r ?? 0;
        expect(r).toBeLessThanOrEqual(before);
        before = r;
      }
    }
  });
  it("finds the way back from the plane of the disc", () => {
    for (const [dx, dy] of places) {
      const [x2, y2] = seen(...above(dx, dy, mouth.core), mouth.core);
      expect(Math.hypot(x2 - dx, y2 - dy)).toBeLessThan(0.01);
    }
  });
  it("stretches nothing before it moves, and never turns it round with a jerk", () => {
    for (const [dx, dy] of places) {
      let before = sink(dx, dy, mouth, 0)!;
      expect(before.torn).toBeLessThan(1e-6);
      for (let p = 0.001; p <= 1; p += 0.001) {
        const to = sink(dx, dy, mouth, p);
        if (!to || to.r < mouth.rim * 0.6) break; // from here on it can no longer be seen
        expect(Math.abs(to.way - before.way)).toBeLessThan(1); // a jerk would be half a turn or more
        expect(to.torn).toBeGreaterThanOrEqual(0);
        expect(to.torn).toBeLessThanOrEqual(1);
        before = to;
      }
    }
  });
  it("starts the lava at the hole and has it cold in every corner at the end", () => {
    expect(since(0, 0, mouth.far, 0)).toBeLessThan(0);
    for (const [dx, dy] of places) {
      expect(since(dx, dy, mouth.far, 0)).toBeLessThanOrEqual(0);
      expect(arrive(dx, dy, mouth.far)).toBeLessThan(1);
      expect(since(dx, dy, mouth.far, 1)).toBeGreaterThanOrEqual(COOL);
    }
  });
});

it("never makes anything larger on its way in", () => {
  for (let r = 0; r <= 1000; r += 50) expect(fit(r, 1000, 80)).toBeLessThanOrEqual(1);
});

describe("the facts", () => {
  it("leave out no place from the way here", () => {
    const shown = [...facts.experience, ...facts.education];
    expect(shown).toHaveLength(way.places.length);
    for (const p of way.places) expect(shown.some((f) => f.name === p.name && f.when === p.when && f.where === p.where), p.name).toBe(true);
  });
  it("know who gave each certificate, and when", () => {
    expect(study.certs).toHaveLength(8);
    for (const c of study.certs) expect(c.by).toMatch(/^.+, [A-Z][a-z]{2} \d{4}$/);
  });
  it("have a heading for every entry in their menu", () => expect(new Set(factsMenu.map((m) => m.id)).size).toBe(5));
});

it("lights up at most one entry of the menu for a part of the page, also for the apps, which have none of their own", () => {
  const lit = menu.flatMap((m) => [...m.chapters]);
  expect(new Set(lit).size).toBe(lit.length);
  expect(menu.map((m) => m.label)).not.toContain("Apps");
  expect(menu.find((m) => (m.chapters as readonly string[]).includes("apps"))?.label).toBe("Projects");
});
it("tells of skills after experience and before projects, in both menus and on the page", () => {
  const order = (list: string[]) => list.filter((x) => ["Experience", "Skills", "Projects"].includes(x));
  for (const m of [menu, factsMenu]) expect(order(m.map((x) => x.label))).toEqual(["Experience", "Skills", "Projects"]);
  const keys = chapters.map((c) => c.key);
  expect(menu.flatMap((m) => [...m.chapters])).toEqual(keys.filter((k) => !["opening", "path", "study"].includes(k)));
  expect(chapters.map((c) => c.first)).toEqual(chapters.map((c) => c.first).sort((a, b) => a - b));
});
