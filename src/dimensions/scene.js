import {
  matrix,
  transform,
  project,
  torus,
  poly,
  cube,
  slice,
  names,
} from "./geometry";
import { initialize, step } from "../nature/model.mjs";
export const objects = [
  ...names,
  "Clifford torus",
  "Build dimensions",
  "Sections",
];
export const titles = [
  "First Light",
  "The Unseen",
  "Opposite Shores",
  "Infinite Symmetry",
  "The Cathedral",
  "Stellar Atlas",
  "Dimensional Echo",
  "One step further",
  "A passing world",
];
export const modes = ["Orthographic", "Perspective", "Stereographic"];
export const colors = ["Aurora", "Moonstone", "Ember"];
export const stages = ["Point", "Segment", "Square", "Cube", "Tesseract"];
export const defaults = (id = 6) => ({
  id,
  angles:
    id === 7
      ? [0, 0, 0, 0, 0, 0]
      : id === 8
        ? [0, 0, 33, 0, 24, 16]
        : [12, -18, 24, 10, 12, 33],
  mode: id === 8 ? 0 : 1,
  d: 2.3,
  yaw: -28,
  pitch: 24,
  speed: 12,
  plane: 2,
  opacity: 72,
  zoom: 100,
  color: 0,
  mark: 0,
  stage: 0,
  level: 0,
  pattern: 0,
});
export const encode = (c) => "#space1=" + encodeURIComponent(JSON.stringify(c));
export function decode(hash) {
  if (hash.length > 1800 || !hash.startsWith("#space1=")) throw Error();
  const x = JSON.parse(decodeURIComponent(hash.slice(8))),
    c = defaults();
  const ranges = {
    id: [0, 8],
    mode: [0, 2],
    d: [1.2, 6],
    yaw: [-180, 180],
    pitch: [-90, 90],
    speed: [1, 60],
    plane: [0, 5],
    opacity: [10, 100],
    zoom: [20, 180],
    color: [0, 2],
    mark: [0, 600],
    stage: [0, 4],
    level: [-1, 1],
    pattern: [0, 1],
  };
  for (const [k, [a, b]] of Object.entries(ranges)) {
    if (
      !Number.isFinite(x[k]) ||
      x[k] < a ||
      x[k] > b ||
      (!["d", "level", "yaw", "pitch"].includes(k) && !Number.isInteger(x[k]))
    )
      throw Error();
    c[k] = x[k];
  }
  if (
    !Array.isArray(x.angles) ||
    x.angles.length !== 6 ||
    !x.angles.every((v) => Number.isFinite(v) && Math.abs(v) <= 180)
  )
    throw Error();
  if (c.id === 8 && c.mode === 2) throw Error();
  return { ...c, angles: x.angles };
}
let ink;
function field() {
  if (!ink) {
    let a = initialize(64, "Islands"),
      b = a.slice();
    for (let t = 0; t < 800; t++) {
      step(a, b, 64, [0.0545, 0.062, 0.16, 0.08]);
      [a, b] = [b, a];
    }
    ink = a;
  }
  return ink;
}
const tau = Math.PI * 2;
export function build(id, stage, pattern, light) {
  if (id !== 6) return id === 7 ? cube(stage) : poly(id === 8 ? 1 : id);
  // Trace a family of closed threads on two circles in perpendicular planes.
  const paths = [],
    count = light ? 84 : 168,
    n = light ? 96 : 192;
  const texture = pattern ? field() : null;
  for (let j = 0; j < count; j++) {
    const path = [],
      f = j / count,
      offset = tau * f + 0.56 * Math.sin(tau * f);
    for (let k = 0; k <= n; k++) {
      const u = (tau * k) / n,
        v = 2 * u + offset + 0.54 * Math.sin(3 * u + offset);
      const sample =
        texture?.[
          2 *
            ((Math.floor((v / tau + 2) * 64) % 64) * 64 +
              (Math.floor((u / tau) * 64) % 64)) +
            1
        ];
      path.push([torus(u, v), sample]);
    }
    paths.push(path);
  }
  return { paths };
}
const palettes = [
  ["#143797", "#236de4", "#16ccb9", "#abfff1"],
  ["#432e91", "#826fe8", "#ebaacc", "#fff4dc"],
  ["#811546", "#dd5341", "#ffac54", "#fffad4"],
];
export function draw(canvas, c, shape) {
  const ctx = canvas.getContext("2d"),
    size = canvas.width;
  ctx.setTransform(size / 1000, 0, 0, size / 1000, size / 2, size / 2);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  const bg = ctx.createRadialGradient(0, 0, 0, 0, 0, 600);
  bg.addColorStop(0, "#0a1926");
  bg.addColorStop(1, "#04080f");
  ctx.fillStyle = bg;
  ctx.fillRect(-500, -500, 1000, 1000);
  const rows = matrix(c.angles),
    palette = palettes[c.color];
  const a = (c.yaw * tau) / 360,
    b = (c.pitch * tau) / 360;
  const factor =
    c.zoom *
    (c.mode === 2
      ? 1.7
      : c.mode === 1
        ? 3.95 * Math.sqrt(1 - 1 / c.d ** 2)
        : 4.15);
  // The camera acts only on the three coordinates that survive projection.
  function screen(p) {
    const q = project(p, c.mode, c.d);
    if (!q) return null;
    const [x, y, z] = q,
      h = z * Math.cos(a) - x * Math.sin(a);
    return [
      factor * (x * Math.cos(a) + z * Math.sin(a)),
      factor * (h * Math.sin(b) - y * Math.cos(b)),
      y * Math.sin(b) + h * Math.cos(b),
    ];
  }
  ctx.globalCompositeOperation = "lighter";
  ctx.lineJoin = "round";
  const alpha = c.opacity / 100;
  if (shape.paths) {
    const gradient = ctx.createLinearGradient(-340, 300, 330, -290);
    palette.forEach((color, i) => gradient.addColorStop(i / 3, color));
    shape.paths.forEach((path, j) => {
      const focus = j === Math.floor(((c.mark - 1) * shape.paths.length) / 168);
      ctx.strokeStyle = focus ? "#fff3bf" : gradient;
      ctx.lineWidth = focus ? 4 : shape.paths.length < 100 ? 1.6 : 1.15;
      let prior = null;
      ctx.beginPath();
      for (const [p, v] of path) {
        const q = screen(transform(rows, p));
        if (q) {
          if (!prior) ctx.moveTo(q[0], q[1]);
          else ctx.lineTo(q[0], q[1]);
          if (c.pattern && prior) {
            ctx.globalAlpha = focus
              ? 1
              : alpha * (0.1 + Math.min(1.2, v * v * 9));
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(q[0], q[1]);
          }
        }
        prior = q;
      }
      ctx.globalAlpha = focus
        ? 1
        : alpha *
          (0.16 + 0.28 * (1 + Math.cos((tau * j) / shape.paths.length)));
      ctx.stroke();
    });
    return [shape.paths.length, 0];
  }
  const rotated = shape.vertices.map((p) => transform(rows, p));
  const { vertices, edges } =
    c.id === 8
      ? slice(rotated, c.level)
      : { vertices: rotated, edges: shape.edges };
  const points = vertices.map(screen);
  for (const [i, j] of edges) {
    const p = points[i],
      q = points[j];
    if (!p || !q) continue;
    const highlight = c.mark === i + 1 || c.mark === j + 1;
    const tone = Math.min(
      3,
      Math.max(
        0,
        Math.floor(2 + vertices[i][3] + vertices[j][3] + 0.4 * (p[2] + q[2])),
      ),
    );
    ctx.strokeStyle = highlight ? "#ffdc9b" : palette[tone];
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(q[0], q[1]);
    const width = highlight ? 4 : edges.length > 300 ? 1.45 : 2.7;
    for (const weight of [5, 1]) {
      ctx.lineWidth = width * weight;
      ctx.globalAlpha =
        (weight === 5 ? 0.075 : 1) *
        (highlight ? 1 : alpha * (c.mark ? 0.25 : 1));
      ctx.stroke();
    }
  }
  points.forEach((p, i) => {
    if (!p) return;
    const radius =
      c.mark === i + 1
        ? 9
        : points.length === 1
          ? 11
          : edges.length > 300
            ? 2.4
            : 5;
    ctx.fillStyle = c.mark === i + 1 ? "#ffce83" : palette[3];
    for (const weight of [3, 1]) {
      ctx.globalAlpha = weight === 1 ? alpha : 0.09 * alpha;
      ctx.beginPath();
      ctx.arc(p[0], p[1], radius * weight, 0, tau);
      ctx.fill();
    }
  });
  return [vertices.length, edges.length];
}
