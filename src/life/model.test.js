import { test, expect } from "vitest";
import { create, tick, edit, measure, generator } from "./model";
import { recipe, encode, decode } from "./config";
import { next, kernel } from "./grid";
import { index, force } from "./motion";
import { inherit, fitness } from "./ecology";
function setup(id, p = {}) {
  const r = recipe(id);
  return create({ ...r, p: { ...r.p, ...p } });
}
function advance(w, t) {
  for (let i = 0; i < t; i++) tick(w);
  return w.s;
}
const total = (a) => a.reduce((x, y) => x + y, 0);
test("block, period two oscillator and diagonal translation", () => {
  for (const pattern of [0, 1, 2]) {
    const w = setup(0, { pattern }),
      before = w.s.a.slice();
    const after = advance(w, [1, 2, 4][pattern]).a;
    const indices = (a) => Array.from(a.keys()).filter((i) => a[i]);
    expect(indices(after)).toEqual(
      indices(before).map((i) => i + (pattern === 2 ? 65 : 0)),
    );
    if (pattern === 1) expect(advance(w, 1).a).not.toEqual(before);
  }
});
test("Gosper core repeats after 30 and emits a moving five-cell object", () => {
  const w = setup(0),
    before = w.s.a.slice();
  const a = advance(w, 30).a.slice();
  expect(total(before)).toBe(36);
  expect(total(a)).toBe(41);
  const extra = a.map((x, i) => x - before[i]);
  expect(total(extra)).toBe(5);
  expect(Math.max(...extra)).toBe(1);
  const gun = setup(0, { pattern: 5 });
  gun.s.a = extra.slice();
  const glider = advance(gun, 4).a;
  expect(glider.every((v, i) => v === (extra[i - 65] || 0))).toBe(true);
});
test("one additional birth count and wrapped boundary", () => {
  for (let i = 0; i <= 8; i++)
    for (const a of [0, 1])
      expect(next(a, i, 1) - next(a, i, 0)).toBe(+(!a && i === 6));
  for (const wrap of [0, 1]) {
    const w = setup(0, { pattern: 5, wrap });
    w.s.a[63] = w.s.a[1] = w.s.a[64] = 1;
    expect(advance(w, 1).a[0]).toBe(wrap);
  }
});
test("normalized convolution reproduces uniform fields and stays bounded", () => {
  for (const r of [3, 6, 10])
    expect(total(kernel(r).map((k) => k[2]))).toBeCloseTo(1, 10);
  const w = setup(2, { start: 2 });
  expect(advance(w, 1).a[1]).toBeCloseTo(0.25, 5);
  expect(advance(w, 15).a.every((x) => x >= 0 && x <= 1)).toBe(true);
  expect(total(advance(setup(2, { start: 3 }), 8).a)).toBe(0);
});
test("spatial search agrees with independent minimum-image all-pairs computation", () => {
  for (const dim of [0, 1])
    for (const radius of [7, 16]) {
      const {
        s: { a },
      } = setup(1, { count: 120, dim });
      const r = radius / 100,
        neighbors = index(a, r, dim);
      for (let i = 0; i < a.length; i += 6) {
        const expected = [],
          actual = [];
        for (let j = 0; j < a.length; j += 6) {
          const d = [0, 1, 2]
            .map((k) => Math.abs(a[i + k] - a[j + k]))
            .map((x) => Math.min(x, 1 - x));
          if (i !== j && Math.hypot(...d) < r) expected.push(j);
        }
        neighbors(i, (j) => actual.push(j));
        expect(actual.sort((a, b) => a - b)).toEqual(expected);
      }
    }
});
test("force law, drift limits and periodic positions", () => {
  expect(force(0.11, 1)).toBeCloseTo(-0.5);
  expect(force(0.61, -0.75)).toBeCloseTo(-0.75);
  expect(force(1, 0.8)).toBeCloseTo(0);
  for (const id of [1, 3]) {
    const w = setup(id, { count: 160 }),
      s = advance(w, 60);
    for (let i = 0; i < s.a.length; i += 6) {
      expect(s.a.slice(i, i + 3).every((x) => x >= 0 && x < 1)).toBe(true);
      expect(Math.hypot(...s.a.slice(i + 3, i + 6))).toBeLessThanOrEqual(
        (id === 1 ? 0.0065 : 0.009) + 1e-8,
      );
    }
  }
});
test("mutation, inheritance and controlled selection under programmed fitness", () => {
  expect(inherit(0.3, 0, generator(7))).toBe(0.3);
  expect(inherit(0.3, 100, generator(7))).not.toBe(0.3);
  expect(fitness(0.5, 50, 80)).toBe(1);
  expect(fitness(0.2, 50, 80)).toBeLessThan(1);
  const w = setup(4, { mutation: 0 }),
    parents = w.s.traits.slice();
  advance(w, 25);
  expect(w.s.traits.every((x) => parents.includes(x))).toBe(true);
  expect(measure(w).stats["Mean gap"]).toBeLessThan(0.05);
});
test("population and food accounting including shock, nonnegative energy", () => {
  const w = setup(5),
    s = w.s,
    initial = total(s.food);
  for (let j = 0; j < 250; j++) {
    const before = s.agents.length;
    if (j === 35) edit(w, [j, "shock", 1]);
    tick(w);
    expect(s.agents.length).toBe(before + s.births - s.deaths);
    expect(total(s.food)).toBeCloseTo(
      initial + s.added - s.eaten - s.removed,
      5,
    );
    expect(
      s.agents.every((x) => x.energy > 0 && x.trait >= 0 && x.trait <= 1),
    ).toBe(true);
    expect(s.food.every((x) => x >= 0 && x <= 1)).toBe(true);
  }
});
test("seeded repeatability, perturbation and validation", () => {
  for (let id = 0; id < 6; id++)
    expect(advance(setup(id), 4)).toEqual(advance(setup(id), 4));
  const w = setup(0, { pattern: 0 }),
    other = setup(0, { pattern: 0 });
  edit(other, [0, "cell", 31 * 64 + 30]);
  expect(advance(w, 4).a).not.toEqual(advance(other, 4).a);
  const c = {
    ...recipe(0),
    t: 4,
    events: [
      [1, "cell", 20],
      [4, "rule", 1],
    ],
  };
  expect(decode(encode(c))).toEqual(c);
  for (const patch of [
    { id: -1 },
    { t: 5001 },
    { events: [[0, "cell", 4096]] },
    { events: [[1, "size", 80]] },
    {
      events: [
        [2, "rule", 1],
        [0, "rule", 1],
      ],
    },
    { events: [[1, "constructor", 1]] },
  ])
    expect(() => decode(encode({ ...c, ...patch }))).toThrow();
});
test("the uniform oscillation is sensitive to the discrete time increment", () => {
  const large = setup(2, { start: 2 }),
    small = setup(2, { start: 2, dt: 2 });
  const x = advance(large, 40).a[0],
    y = advance(small, 200).a[0];
  expect(Math.abs(advance(large, 1).a[0] - x)).toBeGreaterThan(0.09);
  expect(Math.abs(advance(small, 1).a[0] - y)).toBeLessThan(1e-6);
  expect(y).toBeCloseTo(0.15 + 0.024 * Math.sqrt(2 * Math.log(2)), 5);
});

test("initial proximity metrics use the current radius before the first update", () => {
  for (const id of [1, 3]) {
    const w = setup(id, { count: 120 });
    for (const radius of [7, 15]) {
      edit(w, [0, "radius", radius]);
      const before = measure(w);
      const copy = setup(id, { count: 120, radius });
      tick(copy);
      expect(before.stats["Mean neighbors"]).toBeGreaterThan(0);
      expect(before.stats["Mean neighbors"]).toEqual(copy.s.neighbors);
      expect(before.stats["≥4 nearby %"]).toEqual(100 * copy.s.crowded);
      if (id === 3) expect(before.value).toBe(copy.s.crowded);
    }
  }
});
