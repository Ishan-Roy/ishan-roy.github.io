import { BoxGeometry, Matrix4 } from "three";
import { describe, expect, it } from "vitest";
import { archTilt, archY, GAP } from "./layouts";
import { createPeople } from "./people";

describe("the people at the gap", () => {
  const m = new Matrix4();
  const start = () => {
    const people = createPeople(new BoxGeometry(), false);
    const { crowd, first, each } = people.look();
    let closed = false;
    let signed = false;
    const at = (i: number) => (people.mesh.getMatrixAt(i, m), [m.elements[12], m.elements[14]]);
    return {
      people,
      close: () => ((closed = true), people.meet()),
      sign: () => (signed = true),
      open: () => (closed = signed = false),
      pass(seconds: number) {
        for (let t = 0; t < seconds * 120; t++) people.step(1 / 120, closed, signed);
      },
      /** how far along the bridge everybody is, 0 being the middle */
      where: () => (people.write(1, 0), Array.from({ length: crowd }, (_, i) => at(i * 3)[1])),
      /** and the two in front, business first: across and along */
      two: () => (people.write(1, 0), [at(first), at(first + each)]),
      mood: () => people.look().mood,
      /** the bodies of the others: across, up from the ground and along */
      bodies: () => (people.write(1, 0), Array.from({ length: crowd }, (_, i) => (people.mesh.getMatrixAt(i * 3, m), [m.elements[12], m.elements[13] - 0.36, m.elements[14]]))),
    };
  };

  it("climb on and off where the bridge stands on the ground, never through the air", () => {
    const { pass, bodies, close, sign } = start();
    let climbs = 0;
    for (let i = 0; i < 240; i++) {
      if (i === 40) close(), sign();
      pass(0.25);
      for (const [x, y, z] of bodies()) {
        if (Math.abs(x) < 1.62 || y < 0.25) continue; // on the bridge, or on the ground
        climbs++;
        expect(archY(z) - 0.5 / Math.cos(archTilt(z))).toBeLessThan(0.3); // a stone to climb from the ground up
      }
    }
    expect(climbs).toBeGreaterThan(20);
  });

  it("never step into it while the last block is missing", () => {
    const { pass, where, two, mood } = start();
    for (let i = 0; i < 60; i++) {
      pass(0.5);
      expect(Math.min(...[...where(), ...two().map((p) => p[1])].map(Math.abs))).toBeGreaterThan(GAP / 2 + 0.4);
    }
    expect(mood()).toBe("angry");
    const [business, it] = two();
    expect([business[1] > 0, it[1] < 0]).toEqual([true, true]); // each on its own side
  });

  it("wait until the two in front have hugged on the signed block, and then cross", () => {
    const { pass, where, two, mood, close, sign } = start();
    pass(6);
    let waiting: number[] = [];
    while (waiting.length < 3) {
      const before = where();
      pass(0.25);
      waiting = where().flatMap((z, i) => (Math.abs(z) < 5 && z === before[i] ? [i] : []));
    }
    const from = where();
    const corners = two();
    close();
    pass(1.4);
    expect(mood()).toBe("calm");
    two().forEach(([x, z], k) => expect(Math.hypot(x - corners[k][0], z - corners[k][1])).toBeLessThan(0.3)); // the name can be read first
    sign();
    pass(2);
    expect(mood()).toBe("meet");
    two().forEach(([x, z]) => expect(Math.hypot(x, z)).toBeLessThan(GAP / 2));
    waiting.forEach((i) => expect(Math.sign(where()[i])).toBe(Math.sign(from[i])));
    pass(1.5);
    expect(mood()).toBe("walk");
    pass(7);
    waiting.forEach((i) => expect(Math.sign(where()[i])).toBe(-Math.sign(from[i])));
  });

  it("carry on without a jump after the hug", () => {
    const { pass, two, close, sign, mood } = start();
    pass(6);
    close();
    sign();
    let last = two();
    for (let i = 0; i < 120 * 8; i++) {
      pass(1 / 120);
      const now = two();
      now.forEach(([x, z], k) => expect(Math.hypot(x - last[k][0], z - last[k][1])).toBeLessThan(0.1));
      last = now;
    }
    expect(mood()).toBe("walk");
  });

  it("quarrel again at a gap that is open, and stand still beside the name without motion", () => {
    const { people, pass, two, close, sign, open, mood } = start();
    close();
    sign();
    pass(12);
    expect(mood()).toBe("walk");
    open();
    pass(0.1);
    expect(mood()).toBe("angry");
    people.rest(true);
    expect(mood()).toBe("aside");
    two().forEach(([, z]) => expect(z).toBeGreaterThan(GAP / 2 + 0.4));
    people.rest(false);
    expect(mood()).toBe("angry");
  });
});
