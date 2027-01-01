// Save beside measure.mjs. Run with Node 22: node validate.mjs > checks.json
import { diskFlux, measure, pointFlux } from "./measure.mjs";
import assert from "node:assert/strict";
// Independent image-plane calculation. At each image-plane radius r,
// the mapped circle has radius |r-m/r|. Integrate its covered arcs.
function imageArea(beta, rho, m) {
  const u = Math.abs(beta),
    an = u + rho;
  const edge = Math.sqrt(m + (an * an) / 4) + an / 2;
  const n = 16384,
    lo = m / edge,
    h = (edge - lo) / n;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const r = lo + (i + 0.5) * h,
      q = Math.abs(r - m / r);
    if (u + q <= rho) area += 2 * Math.PI * r;
    else if (Math.abs(u - q) < rho) {
      const z = (u * u + q * q - rho * rho) / (2 * u * q);
      area += 2 * Math.acos(Math.max(-1, Math.min(1, z))) * r;
    }
  }
  return (area * h) / (Math.PI * rho * rho);
}
// Deliberately retain grid errors, even when a source is under-resolved.
function raster(beta, rho, n, halfWidth) {
  let count = 0;
  const h = (2 * halfWidth) / n;
  for (let row = 0; row < n; row++) {
    const y = (row + 0.5) * h - halfWidth;
    for (let col = 0; col < n; col++) {
      const x = (col + 0.5) * h - halfWidth;
      const f = 1 - 1 / (x * x + y * y);
      if ((x * f - beta) ** 2 + (y * f) ** 2 <= rho * rho) count++;
    }
  }
  return (count * h * h) / (Math.PI * rho * rho);
}
const comparisons = [],
  grids = [],
  sheetChecks = [];
for (const mass of [0.25, 1, 4])
  for (const rho of [0.02, 0.05, 0.1, 0.2])
    for (const beta of [0, 0.01, 0.02, 0.05, 0.1, 0.2, 0.29, 0.4, 0.8]) {
      const result = measure({ mass, beta, rho, lambda: 1 });
      const ref = imageArea(beta, rho, mass);
      const exact = beta === 0 ? Math.sqrt(1 + (4 * mass) / rho ** 2) : null;
      const relativeError = Math.abs(result.diskGain / ref - 1);
      comparisons.push({ ...result, ref, exact, relativeError });
      assert(relativeError < 0.001);
      assert(result.relativeChange < 0.0001);
      if (exact) assert(Math.abs(result.diskGain / exact - 1) < 0.00001);
      if (mass === 1 && rho <= 0.1 && [0, 0.1, 0.4].includes(beta)) {
        for (const n of [256, 512, 1024, 2048])
          for (const width of [4, 6]) {
            const value = raster(beta, rho, n, width / 2);
            grids.push({
              rho,
              beta,
              n,
              width,
              value,
              relativeError: Math.abs(value / result.diskGain - 1),
            });
          }
      }
    }
for (let i = -80; i <= 80; i++) {
  const beta = i / 100;
  for (const lambda of [0.5, 0.75, 1]) {
    const m = measure({ beta, mass: 1, rho: 0.1, lambda });
    const residual = Math.max(
      ...(m.images || [-1, 1]).map((x) =>
        Math.abs(x - m.centralMass / x - m.sheet * x - m.actualOffset),
      ),
    );
    assert(residual < 1e-12);
    sheetChecks.push({ beta, lambda, residual });
  }
}
const small = diskFlux(0.4, 0.0001);
assert(Math.abs(small / pointFlux(0.4) - 1) < 1e-6);
console.log(
  JSON.stringify(
    {
      version: 1,
      units: "reference Einstein angle",
      comparisons,
      grids,
      sheetChecks,
      small,
    },
    null,
    2,
  ),
);
