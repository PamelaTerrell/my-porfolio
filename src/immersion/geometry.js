import { matrix, transform, poly } from "../dimensions/geometry";
export function paths() {
  const lines = [];
  for (const id of [4, 5]) {
    const { vertices, edges } = poly(id);
    for (const p of vertices)
      lines.push({ points: [p, p], ink: id === 4 ? 2 : 3 });
    for (const [i, j] of edges)
      lines.push({
        points: [vertices[i], vertices[j]],
        ink: id === 4 ? 0.12 : 0.92,
      });
  }
  return lines;
}
export function view(time, aspect, lines) {
  const t = time * 0.075;
  const rot = matrix([
    0,
    0,
    13 * Math.sin(t),
    0,
    3 * Math.sin(t * 2),
    time * 2,
  ]);
  const camera = matrix([0, 0, 0, 31.7174744, 0, 0]);
  const tilt = aspect < 0.9 ? 90 : 0;
  const roll = matrix([tilt, 0, 0, 0, 0, 0]);
  const rows = camera.map((row) => row.slice());
  for (let j = 0; j < 4; j++) {
    const col = transform(
      roll,
      camera.map((r) => r[j]),
    );
    col.forEach((v, i) => (rows[i][j] = v));
  }
  const d = 1.07;
  function project(p) {
    const a = transform(rot, p);
    const b = transform(rows, a);
    return b.slice(0, 3).map((x) => x / (d - a[3]));
  }
  let x = Infinity,
    y = x,
    X = -x,
    Y = -x;
  for (const l of lines)
    if (l.ink > 1)
      for (
        let j = 0;
        j < l.points.length;
        j += l.points.length === 2 ? 1 : 12
      ) {
        const [u, v] = project(l.points[j]);
        x = Math.min(x, u);
        X = Math.max(X, u);
        y = Math.min(y, v);
        Y = Math.max(Y, v);
      }
  return {
    rot,
    rows,
    d,
    project,
    cx: (X + x) / 2,
    cy: (Y + y) / 2,
    k: Math.min((1.92 * aspect) / (X - x), 1.94 / (Y - y)),
  };
}
