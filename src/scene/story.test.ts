import { describe, expect, it } from "vitest";
import { howFar, pastFor } from "./story";

describe("the reader's place", () => {
  it("is found again in the same window", () => {
    for (const height of [262, 844, 1350, 3123]) // folded up, exactly one window, pinned, and the longest one
      for (let past = -380; past < height - 380; past += 37) expect(pastFor(howFar(past, height, 844), height, 844)).toBeCloseTo(past, 6);
  });

  it("is the same step of a pinned chapter after the phone is turned", () => {
    const [tall, low] = [[1857, 844], [748, 340]]; // the same 2.2 windows, upright and sideways
    for (const run of [0, 0.34, 0.5, 0.76, 1]) {
      const past = run * (tall[0] - tall[1]);
      const turned = pastFor(howFar(past, tall[0], tall[1]), low[0], low[1]);
      expect(turned / (low[0] - low[1])).toBeCloseTo(run, 6);
    }
  });

  it("stays between two chapters when the reader is between them", () => {
    expect(pastFor(howFar(-422, 1857, 844), 748, 340)).toBeCloseTo(-170, 6); // half a window before it
    expect(pastFor(howFar(1857 - 422, 1857, 844), 748, 340)).toBeCloseTo(748 - 170, 6); // half a window after it
  });
});
