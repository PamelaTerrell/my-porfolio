import { expect, it } from "vitest";
import { infer } from "./inverse.mjs";
import { measure } from "./measure.mjs";
it("recovers both signs and encloses every corner of the error box", () => {
  for (const beta of [-0.6, 0.4, 0.6])
    for (const mass of [0.36, 0.96, 1.44]) {
      const [a, b] = measure({ mass, beta, rho: 0.1, lambda: 1 }).images;
      const fit = infer(a, b, 0.02);
      expect(fit.mass).toBeCloseTo(mass, 12);
      expect(fit.beta).toBeCloseTo(beta, 12);
      for (const l of [a - 0.02, a + 0.02])
        for (const r of [b - 0.02, b + 0.02]) {
          expect(-l * r).toBeGreaterThanOrEqual(fit.low);
          expect(-l * r).toBeLessThanOrEqual(fit.high);
        }
    }
});
it("rejects uncertainty crossing the lens", () =>
  expect(() => infer(-0.01, 1, 0.02)).toThrow());
