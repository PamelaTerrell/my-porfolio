import { it, expect } from "vitest";
import { measure, diskFlux, pointFlux } from "./measure.mjs";
import { images } from "./model";
it("keeps center roots and finite disk flux continuous through alignment", () => {
  for (const mass of [0.25, 1, 4])
    for (const r of [0.02, 0.05, 0.1, 0.2]) {
      const exact = Math.hypot(r, 2 * Math.sqrt(mass)) / r;
      expect(Math.abs(diskFlux(0, r, mass) / exact - 1)).toBeLessThan(1e-6);
      expect(diskFlux(-0.4, r, mass)).toBe(diskFlux(0.4, r, mass));
    }
  expect(pointFlux(0)).toBeNull();
  expect(Math.abs(diskFlux(0.4, 0.0001) / pointFlux(0.4) - 1)).toBeLessThan(
    1e-6,
  );
});
it("preserves both positions under sheet scaling and rescales absolute flux gain", () => {
  for (let k = -80; k <= 80; k++) {
    const beta = k / 100;
    const a = measure({ beta, rho: 0.1, mass: 1, lambda: 1 });
    const b = measure({ beta, rho: 0.1, mass: 1, lambda: 0.5 });
    expect(b.images).toEqual(a.images);
    for (const x of b.images || [-1, 1])
      expect(x - b.centralMass / x - b.sheet * x).toBeCloseTo(
        b.actualOffset,
        11,
      );
    if (beta) expect(b.images).toEqual(images(beta));
    expect(b.diskGain).toBeCloseTo(4 * a.diskGain, 10);
  }
});
it("rejects nonphysical source sizes", () =>
  expect(() => diskFlux(0, 0)).toThrow());
