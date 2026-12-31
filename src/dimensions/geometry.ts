export type Point = [number, number, number, number];
type Edge = [number, number];
export const planes = ["XY", "XZ", "XW", "YZ", "YW", "ZW"];
export const pairs: Edge[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
];
export const names = [
  "5-cell",
  "Tesseract",
  "16-cell",
  "24-cell",
  "120-cell",
  "600-cell",
];
export const cells = [
  "5 tetrahedra",
  "8 cubes",
  "16 tetrahedra",
  "24 octahedra",
  "120 dodecahedra",
  "600 tetrahedra",
];
const point = (f: (i: number) => number): Point => [f(0), f(1), f(2), f(3)];
export const unit = (p: Point) => {
  const length = Math.hypot(...p);
  return point((i) => p[i] / length);
};
// Bit i chooses which copy along coordinate i. Toggle one bit for an edge.
export function cube(d = 4) {
  const edges: Edge[] = [];
  const vertices = Array.from({ length: 1 << d }, (_, j) => {
    for (let i = 0; i < d; i++)
      if (!(j & (1 << i))) edges.push([j, j | (1 << i)]);
    return point((i) => (i >= d ? 0 : (j & (1 << i) ? 1 : -1) / Math.sqrt(d)));
  });
  return { vertices, edges };
}
function nearest(vertices: Point[]) {
  let min = Infinity,
    edges: Edge[] = [];
  for (let i = 0; i < vertices.length; i++)
    for (let j = 0; j < i; j++) {
      const d = vertices[i].reduce(
        (s, x, k) => s + (x - vertices[j][k]) ** 2,
        0,
      );
      if (d < min - 1e-9) {
        min = d;
        edges = [];
      }
      if (Math.abs(d - min) < 1e-9) edges.push([i, j]);
    }
  return { vertices, edges };
}
function large() {
  const phi = (1 + Math.sqrt(5)) / 2;
  const vertices = [...axes(), ...cube().vertices];
  // Even permutations of the golden-ratio family have one handedness.
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 4; b++)
      for (let c = 0; c < 4; c++) {
        if (a === b || a === c || b === c) continue;
        const perm = [a, b, c, 6 - a - b - c];
        const inversions = perm.reduce(
          (n, x, i) => n + perm.slice(i + 1).filter((y) => x > y).length,
          0,
        );
        if (inversions % 2) continue;
        for (const x of [-1, 1])
          for (const y of [-1, 1])
            for (const z of [-1, 1])
              vertices.push(
                point((i) => [x * phi, y, z / phi, 0][perm[i]] / 2),
              );
      }
  return nearest(vertices);
}
function axes() {
  return Array.from({ length: 8 }, (_, j) =>
    point((i) => (i === j >> 1 ? (j % 2 ? 1 : -1) : 0)),
  );
}
export function poly(id: number) {
  if (id === 0) {
    // A regular tetrahedron at w = -1/4 and its fourth-dimensional apex.
    const base = cube(3).vertices.filter(([x, y, z]) => x * y * z > 0);
    const vertices = base.map((p) =>
      point((i) => (i === 3 ? -0.25 : (p[i] * Math.sqrt(15)) / 4)),
    );
    vertices.push([0, 0, 0, 1]);
    return nearest(vertices);
  }
  if (id === 1) return cube();
  if (id === 2) return nearest(axes());
  if (id === 3)
    return nearest(
      pairs.flatMap(([a, b]) =>
        cube(2).vertices.map((p) =>
          point((i) => (i === a ? p[0] : i === b ? p[1] : 0)),
        ),
      ),
    );
  const shape = large();
  if (id === 5) return shape;
  // Four mutually adjacent vertices define a tetrahedron. Its radial center
  // is a vertex of the dual 120-cell. Descending indices prevent duplicates.
  const lower = shape.vertices.map(() => new Set<number>());
  for (const [i, j] of shape.edges) lower[i].add(j);
  const dual: Point[] = [];
  lower.forEach((neighbors, a) => {
    for (const b of neighbors)
      for (const c of lower[b])
        if (neighbors.has(c))
          for (const d of lower[c])
            if (neighbors.has(d) && lower[b].has(d))
              dual.push(
                unit(
                  point((i) =>
                    [a, b, c, d].reduce((s, j) => s + shape.vertices[j][i], 0),
                  ),
                ),
              );
  });
  return nearest(dual);
}
// Compose plane matrices once per frame by rotating the rows of the identity.
export function matrix(degrees: number[]) {
  const rows = [0, 1, 2, 3].map((j) => point((i) => +(i === j)));
  pairs.forEach(([i, j], k) => {
    const t = (degrees[k] * Math.PI) / 180,
      s = Math.sin(t),
      c = Math.cos(t);
    const a = rows[i],
      b = rows[j];
    rows[i] = point((l) => c * a[l] - s * b[l]);
    rows[j] = point((l) => s * a[l] + c * b[l]);
  });
  return rows;
}
export function transform(rows: Point[], p: Point) {
  return point(
    (i) =>
      rows[i][0] * p[0] +
      rows[i][1] * p[1] +
      rows[i][2] * p[2] +
      rows[i][3] * p[3],
  );
}
export function project([x, y, z, w]: Point, mode: number, d: number) {
  // Omit samples near the stereographic pole rather than joining across infinity.
  if (mode === 2 && 1 - w < 0.025) return null;
  const scale = mode === 0 ? 1 : mode === 1 ? d / (d - w) : 1 / (1 - w);
  return [x * scale, y * scale, z * scale];
}
export function torus(u: number, v: number): Point {
  return [
    Math.cos(u) * Math.SQRT1_2,
    Math.sin(u) * Math.SQRT1_2,
    Math.cos(v) * Math.SQRT1_2,
    Math.sin(v) * Math.SQRT1_2,
  ];
}
// Each square face cut by w = level contributes a line segment, point or square.
export function slice(vertices: Point[], level: number) {
  const points: Point[] = [],
    edges: Edge[] = [],
    seen = new Set<string>();
  function add(p: Point) {
    const i = points.findIndex((q) =>
      q.every((x, k) => Math.abs(x - p[k]) < 1e-8),
    );
    return i < 0 ? points.push(p) - 1 : i;
  }
  function join(a: number, b: number) {
    const key = [Math.min(a, b), Math.max(a, b)].join();
    if (a !== b && !seen.has(key)) {
      edges.push([a, b]);
      seen.add(key);
    }
  }
  for (const [i, j] of pairs)
    for (let a = 0; a < 16; a++) {
      const b = 1 << i,
        c = 1 << j;
      if (a & (b | c)) continue;
      const face = [a, a + b, a + b + c, a + c].map((k) => vertices[k]);
      const cuts = new Set<number>();
      face.forEach((p, k) => {
        const q = face[(k + 1) % 4],
          u = p[3] - level,
          v = q[3] - level;
        if (Math.abs(u) < 1e-9) cuts.add(add(p));
        if (u * v < 0)
          cuts.add(add(point((l) => p[l] + ((q[l] - p[l]) * u) / (u - v))));
      });
      const ids = [...cuts];
      if (ids.length === 2) join(ids[0], ids[1]);
      if (ids.length === 4) ids.forEach((x, k) => join(x, ids[(k + 1) % 4]));
    }
  return { vertices: points, edges };
}
