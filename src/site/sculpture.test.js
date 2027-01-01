import { it, expect } from "vitest";
import { cloud } from "./sculpture";
it.each([0, 1, 2, 3, 4, 5])(
  "creates a bounded, repeatable preview for work %i",
  (id) => {
    const points = cloud(id, 4000);
    expect(points.length).toBe(20000);
    expect(points.every((n) => Number.isFinite(n) && Math.abs(n) < 3)).toBe(
      true,
    );
    expect(points).toEqual(cloud(id, 4000));
    expect(points[0]).not.toBe(cloud((id + 1) % 6, 4000)[0]);
  },
);
import archive from "./entrance-samples.txt?raw";
it("retains the complete Lorenz, concentration and particle samples", () => {
  expect(
    archive
      .trim()
      .split("\n")
      .map((line) => atob(line).length),
  ).toEqual([6400 * 3, 96 * 96, 960 * 2 * 9]);
});
