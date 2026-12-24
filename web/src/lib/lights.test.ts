import { describe, expect, it } from "vitest";
import { litGrid, nextCell, pointsFor, SIZE } from "./lights";

describe("lights", () => {
  it("scores quick taps higher and never below 1", () => {
    expect(pointsFor(0)).toBe(10);
    expect(pointsFor(300)).toBeGreaterThan(pointsFor(900));
    expect(pointsFor(60_000)).toBe(1);
  });
  it("lights exactly one cell", () => {
    const g = litGrid({ row: 1, col: 2 });
    expect(g.flat().filter(Boolean)).toHaveLength(1);
    expect(g[1]![2]).toBe(true);
    expect(g).toHaveLength(SIZE);
  });
  it("never repeats the previous cell and stays in bounds", () => {
    const prev = { row: 0, col: 0 };
    for (let i = 0; i < 50; i++) {
      const c = nextCell(prev);
      expect(c).not.toEqual(prev);
      expect(c.row).toBeLessThan(SIZE);
      expect(c.col).toBeLessThan(SIZE);
    }
  });
});
