// Run from project root with Node 22. No imports from the simulator.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const { comparisons, grids, sheetChecks } = JSON.parse(
  readFileSync(process.argv[2] ?? "src/light/checks.json"),
);
assert.deepEqual(
  [comparisons.length, grids.length, sheetChecks.length],
  [108, 72, 483],
);
// Average the point gain on source-plane annuli. Cosine substitution
// regularizes both endpoints. The inner full circles integrate exactly.
function gain({ beta: u, rho: p, mass: m }, n, simpson = true) {
  if (!u) return Math.hypot(p, 2 * Math.sqrt(m)) / p;
  const lo = Math.abs(u - p),
    w = 2 * Math.min(u, p);
  let sum = 0;
  for (let i = 1; i < n; i++) {
    const t = (Math.PI * i) / n,
      r = lo + w * Math.sin(t / 2) ** 2;
    const arc =
      2 *
      Math.atan2(
        Math.sqrt(Math.max(0, ((r + u) ** 2 - p * p) * (p * p - (r - u) ** 2))),
        r * r + u * u - p * p,
      );
    sum +=
      (((simpson ? (i % 2 ? 4 : 2) / 3 : 1) * arc * (r * r + 2 * m)) /
        Math.sqrt(r * r + 4 * m)) *
      Math.sin(t);
  }
  return (
    ((sum * w) / (2 * n) + (p > u ? lo * Math.sqrt(lo * lo + 4 * m) : 0)) /
    (p * p)
  );
}
const disks = comparisons.map((d) => {
  const independent = gain(d, 8192),
    err = Math.abs(d.diskGain / independent - 1);
  assert(err < 1e-6 && Math.abs(independent / gain(d, 4096) - 1) < 1e-10);
  if (d.beta) {
    const [a, b] = d.images;
    const flux = [a, b].reduce(
      (v, x) => v + 1 / Math.abs(1 - (d.mass / x ** 2) ** 2),
      0,
    );
    assert(Math.abs(flux / d.pointGain - 1) < 1e-10);
  } else assert.equal(d.ring, Math.sqrt(d.mass));
  // Keep the first audit rule that missed the 1e-10 convergence goal.
  const trapezoidChange = Math.abs(
    gain(d, 8192, false) / gain(d, 4096, false) - 1,
  );
  return { ...d, independent, err, trapezoidChange };
});
// Count one half-plane, using the squared source distance without division.
for (const { n, width, beta, rho, value } of grids) {
  const h = width / n;
  let count = 0;
  for (let j = 0; j < n / 2; j++) {
    const y = (j + 0.5) * h;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * h,
        r = x * x + y * y,
        q = r - 1;
      if ((x * q - beta * r) ** 2 + (y * q) ** 2 <= (rho * r) ** 2) count += 2;
    }
  }
  assert.equal(count, Math.round((value * Math.PI * rho * rho) / h ** 2));
}
let worst = 0;
for (const { beta: b, lambda: l, residual } of sheetChecks) {
  // Solve the transformed quadratic using a stable large root and product.
  const a = l,
    c = -l,
    B = -l * b,
    x = (-B + (B > 0 ? -1 : 1) * Math.sqrt(B * B - 4 * a * c)) / (2 * a);
  for (const r of [x, c / (a * x)]) {
    const delta = Math.abs(r - l / r - (1 - l) * r - l * b);
    assert(delta < 1e-14 && residual < 1e-14);
    worst = Math.max(worst, delta);
  }
}
const max = (a, k) => Math.max(...a.map((x) => x[k]));
const reversals = grids.filter((x) =>
  grids.some(
    (y) =>
      x.beta === y.beta &&
      x.rho === y.rho &&
      x.width === y.width &&
      x.n === 2 * y.n &&
      x.relativeError > y.relativeError,
  ),
);
console.log(
  JSON.stringify(
    {
      cases: 663,
      trapezoidMisses: disks.filter((x) => x.trapezoidChange >= 1e-10).length,
      maxDiskError: max(disks, "err"),
      maxAnnulusDifference: max(disks, "relativeError"),
      worst,
      overOnePercent: grids.filter((x) => x.relativeError > 0.01).length,
      worstGrid: grids.find(
        (x) => x.relativeError === max(grids, "relativeError"),
      ),
      reversals,
      disks,
    },
    null,
    2,
  ),
);
