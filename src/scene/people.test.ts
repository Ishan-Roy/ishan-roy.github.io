import { BoxGeometry, Matrix4 } from "three";
import { describe, expect, it } from "vitest";
import { GAP } from "./layouts";
import { createPeople } from "./people";

describe("the people at the gap", () => {
  const people = createPeople(new BoxGeometry(), false);
  const m = new Matrix4();
  const pass = (seconds: number, open: boolean) => {
    for (let t = 0; t < seconds * 120; t++) people.step(1 / 120, open);
  };
  /** how far along the bridge everybody is, 0 being the middle */
  const where = () => {
    people.write(1, 0);
    return Array.from({ length: people.mesh.count / 3 }, (_, i) => (people.mesh.getMatrixAt(i * 3, m), m.elements[14]));
  };

  it("never step into it while the last block is missing", () => {
    for (let i = 0; i < 60; i++) {
      pass(0.5, false);
      expect(Math.min(...where().map(Math.abs))).toBeGreaterThan(GAP / 2 + 0.4);
    }
  });

  it("wait until the block is signed, and then cross", () => {
    let waiting: number[] = [];
    while (waiting.length < 3) {
      const before = where();
      pass(0.25, false);
      waiting = where().flatMap((z, i) => (Math.abs(z) < 4 && z === before[i] ? [i] : []));
    }
    const from = where();
    people.cheer();
    pass(1.9, false);
    waiting.forEach((i) => expect(where()[i]).toBe(from[i]));
    people.cross();
    pass(6, true);
    waiting.forEach((i) => expect(Math.sign(where()[i])).toBe(-Math.sign(from[i])));
  });
});
