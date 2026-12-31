import { test, expect } from "vitest";
import {
  poly,
  cube,
  matrix,
  transform,
  slice,
  torus,
  project,
} from "./geometry";
const length = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
const R = matrix([13, -22, 41, 8, 91, -36]);
for (const [i, [n, e, k]] of [
  [5, 10, 4],
  [16, 32, 4],
  [8, 24, 6],
  [24, 96, 8],
  [600, 1200, 4],
  [120, 720, 12],
].entries()) {
  test("regular connected graph " + n, () => {
    const { vertices: v, edges } = poly(i);
    expect([v.length, edges.length]).toEqual([n, e]);
    const adj = v.map(() => new Set()),
      p = v.map((x) => transform(R, x));
    let min = Infinity,
      max = 0,
      error = 0;
    for (const [a, b] of edges) {
      adj[a].add(b);
      adj[b].add(a);
      const d = length(v[a], v[b]);
      min = Math.min(min, d);
      max = Math.max(max, d);
      error = Math.max(error, Math.abs(length(p[a], p[b]) - d));
    }
    const reached = new Set([0]);
    for (const a of reached) for (const b of adj[a]) reached.add(b);
    expect(reached.size).toBe(n);
    expect(adj.every((x) => x.size === k)).toBe(true);
    expect(min).toBeCloseTo(
      [
        Math.sqrt(2.5),
        1,
        Math.SQRT2,
        1,
        (3 - Math.sqrt(5)) / Math.sqrt(8),
        (Math.sqrt(5) - 1) / 2,
      ][i],
      10,
    );
    expect(max - min).toBeLessThan(1e-12);
    expect(error).toBeLessThan(1e-12);
    expect(p.every((x) => Math.abs(Math.hypot(...x) - 1) < 1e-12)).toBe(true);
  });
}
test("construction and sections", () => {
  expect([0, 1, 2, 3, 4].map((d) => cube(d).edges.length)).toEqual([
    0, 1, 4, 12, 32,
  ]);
  for (const w of [0, 0.5, 0.6]) {
    const s = slice(cube().vertices, w);
    expect([s.vertices.length, s.edges.length]).toEqual(
      w > 0.5 ? [0, 0] : [8, 12],
    );
  }
  const s = slice(
    cube().vertices.map((p) => transform(R, p)),
    0,
  );
  expect(s.vertices.every((p) => Math.abs(p[3]) < 1e-9)).toBe(true);
  expect(s.edges.length * 2).toBe(3 * s.vertices.length);
});
test("projection and quarter turn", () => {
  expect(transform(matrix([0, 0, 90, 0, 0, 0]), [1, 0, 0, 0])[3]).toBeCloseTo(
    1,
  );
  expect(project([1, 2, 3, 0.5], 0, 2)).toEqual([1, 2, 3]);
  expect(project([1, 0, 0, 0.5], 1, 2)[0]).toBeCloseTo(4 / 3);
  expect(project([0, 0, 0, 1], 2, 2)).toBeNull();
  expect(Math.hypot(...torus(0.2, 8))).toBeCloseTo(1, 12);
});
import { defaults, encode, decode, build } from "./scene";
test("links are versioned, finite and limited to known fields", () => {
  const c = defaults();
  expect(decode(encode({ ...c, other: 1 }))).toEqual(c);
  for (const bad of [
    { id: 9 },
    { angles: [0] },
    { d: 1 },
    { speed: -1 },
    { id: 8, mode: 2 },
    { pattern: 2 },
    { angles: [0, 0, 0, 0, 0, "0"] },
  ])
    expect(() => decode(encode({ ...c, ...bad }))).toThrow();
});
test("all plane rotations preserve the orthonormal basis", () => {
  const rows = matrix([40, 32, 18, -5, 161, 74]);
  rows.forEach((p, i) =>
    rows.forEach((q, j) =>
      expect(p.reduce((n, x, k) => n + x * q[k], 0)).toBeCloseTo(
        +(i === j),
        12,
      ),
    ),
  );
});
test("the 24-cell equals the midpoints of the 16-cell edges rescaled", () => {
  const { vertices, edges } = poly(2),
    actual = poly(3).vertices;
  for (const [a, b] of edges) {
    const point = vertices[a].map((x, i) => (x + vertices[b][i]) / Math.SQRT2);
    expect(actual.some((p) => length(point, p) < 1e-12)).toBe(true);
  }
});
test("Clifford threads close even in the shaded study", () => {
  for (const path of build(6, 0, 1, true).paths) {
    expect(length(path[0][0], path.at(-1)[0])).toBeLessThan(1e-12);
    expect(path.every(([, v]) => Number.isFinite(v))).toBe(true);
  }
});
