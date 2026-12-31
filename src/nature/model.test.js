import { test, expect } from "vitest";
import {
  step,
  disturb,
  initialize,
  recipe,
  encode,
  decode,
  presets,
  currentRates,
} from "./model.mjs";
function run(c, t, dt = 1) {
  let a = initialize(c.n, c.seed),
    b = a.slice();
  for (let j = 0; j < t / dt; j++) {
    step(a, b, c.n, c.initial, dt);
    [a, b] = [b, a];
  }
  return a;
}
test("uniform fixed point and deterministic islands", () => {
  expect(run({ ...recipe(), seed: "Uniform", n: 12 }, 10)).toEqual(
    initialize(12, "Uniform"),
  );
  expect(initialize(32, "Islands")).toEqual(initialize(32, "Islands"));
});
test("wrapped diffusion conserves mass without reaction or sources", () => {
  const a = new Float32Array(32),
    b = a.slice();
  a[0] = 1;
  step(a, b, 4, [0, 0, 0.16, 0.08]);
  expect(b[6]).toBeCloseTo(0.16);
  expect(b[24]).toBeCloseTo(0.16);
  expect(b.reduce((x, y) => x + y)).toBeCloseTo(1);
  disturb(a, 4, 0, 0);
  expect(a[31]).toBe(0.25);
});
test("reaction converts U into V and feed dilutes V", () => {
  const a = new Float32Array([0.5, 0.25]),
    b = a.slice();
  step(a, b, 1, [0.04, 0.06, 0.16, 0.08]);
  expect(b[0]).toBeCloseTo(0.48875, 6);
  expect(b[1]).toBeCloseTo(0.25625, 6);
});
test("replay inputs are bounded and ordered", () => {
  const c = recipe();
  c.events = [
    [1, 4, 5],
    [1, [0.03, 0.05, 0.12, 0.07]],
  ];
  expect(decode(encode(c))).toEqual(c);
  expect(currentRates(c)[0]).toBe(0.03);
  for (const patch of [
    { t: 25000 },
    { n: 1 },
    { seed: "x" },
    { events: [[0, 192, 1]] },
    {
      events: [
        [4, 0, 0],
        [3, 0, 0],
      ],
    },
    { events: Array(49).fill([1, 1, 1]) },
    { initial: [0, 0, 0, 0] },
  ])
    expect(() => decode(encode({ ...c, ...patch }))).toThrow();
});
test("half steps reduce short-time difference from a fine reference", () => {
  const c = recipe(0, 32),
    ref = run(c, 10, 0.0625);
  const errors = [1, 0.5, 0.25].map((dt) =>
    Math.sqrt(
      run(c, 10, dt).reduce((s, x, i) => s + (x - ref[i]) ** 2, 0) / ref.length,
    ),
  );
  expect(errors[0]).toBeLessThan(0.002);
  expect(errors[1]).toBeLessThan(errors[0]);
  expect(errors[2]).toBeLessThan(errors[1]);
});
test("all study endpoints remain finite with visible differences in V", () => {
  presets.forEach((_, i) => {
    const c = recipe(i, 96),
      a = run(c, c.t),
      v = a.filter((_, j) => j % 2);
    expect(a.every((x) => x >= 0 && x < 2)).toBe(true);
    expect(Math.max(...v) - Math.min(...v)).toBeGreaterThan(0.05);
  });
});
