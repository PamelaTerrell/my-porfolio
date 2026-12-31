export const systems = [
  {
    name: "Lorenz",
    kind: "Convection",
    symbol: "ρ",
    parameter: "Heating ratio",
    range: [16, 40, 0.1],
    value: 28,
    step: 0.008,
    burn: 3200,
    center: [0, 0, 25],
    size: 31,
    seed: [1, 1, 1],
    yaw: 32,
    pitch: 7,
    shape: "Two folded wings joined by a narrow crossing.",
    explore:
      "Imagine a shallow layer of fluid heated from below. A roll can turn in either direction. In this simplified convection model the two wings represent opposite directions of circulation. A loop can stay on one wing for several turns before crossing.",
    tryIt:
      "Lower ρ (rho, pronounced row) to 16. As heating weakens, many paths settle toward steady circulation. Return to 28 and watch the crossings.",
    equations: ["ẋ = σ(y − x)", "ẏ = x(ρ − z) − y", "ż = xy − βz"],
    definitions:
      "x measures circulation, y a horizontal temperature contrast and z a distortion of the vertical temperature profile. σ = 10 is the Prandtl number. β = 8/3 reflects geometry. ρ compares heating with the threshold for convection.",
    url: "https://scipython.com/blog/the-lorenz-attractor/",
    field: ([x, y, z], r) => [
      10 * (y - x),
      x * (r - z) - y,
      x * y - (8 * z) / 3,
    ],
  },
  {
    name: "Aizawa",
    kind: "Twisted shell",
    symbol: "d",
    parameter: "Rotation rate",
    range: [3.2, 3.8, 0.01],
    value: 3.5,
    step: 0.025,
    burn: 1200,
    center: [0, 0, 0.65],
    size: 2,
    seed: [0.1, 0, 0],
    yaw: 12,
    pitch: 24,
    shape: "A flared shell surrounding a twisting central column.",
    explore:
      "A point spirals around a vertical axis. Above a particular height the spiral widens. Below it the spiral tightens. Height in turn depends on distance from the axis. That feedback can fold a shell around a slender core.",
    tryIt:
      "Increase d to turn faster. View the shell from above by rotating it vertically. Look for a change in the opening at its center.",
    equations: [
      "ẋ = (z − b)x − dy",
      "ẏ = dx + (z − b)y",
      "ż = c + az − z³/3 − (x² + y²)(1 + ez) + fzx³",
    ],
    definitions:
      "This mathematical model uses a = 0.95 for vertical growth, b = 0.7 for the radial threshold, c = 0.6 for vertical bias, d for angular speed, e = 0.25 for radial coupling and f = 0.1 for asymmetry. Here ez means multiplication. Published and online variants differ.",
    url: "https://github.com/jaishakj/Strange-Attractor-Visualiser",
    field: ([x, y, z], d) => [
      (z - 0.7) * x - d * y,
      d * x + (z - 0.7) * y,
      0.6 +
        0.95 * z -
        (z * z * z) / 3 -
        (x * x + y * y) * (1 + 0.25 * z) +
        0.1 * z * x * x * x,
    ],
  },
  {
    name: "Thomas",
    kind: "Cyclic symmetry",
    symbol: "b",
    parameter: "Damping",
    range: [0.16, 0.24, 0.000001],
    value: 0.208186,
    step: 0.08,
    burn: 3200,
    center: [0, 0, 0],
    size: 5.7,
    seed: [0.1, 0, 0],
    yaw: 45,
    pitch: 35,
    shape: "Interwoven arcs repeat around three equivalent axes.",
    explore:
      "Think of three voices taking turns. Each coordinate responds to the sine of the next, while a steady drag pulls it back. Exchanging x for y, y for z and z for x leaves the rules unchanged.",
    tryIt:
      "Reduce b to weaken drag, then rotate the figure. Which loops extend farther? Each axis follows exactly the same rule.",
    equations: ["ẋ = sin(y) − bx", "ẏ = sin(z) − by", "ż = sin(x) − bz"],
    definitions:
      "The three sine terms use radians. The linear loss coefficient b acts equally along every axis. The cyclic symmetry belongs to the equations. A finite sample can look uneven.",
    url: "https://iopscience.iop.org/article/10.1088/2632-2153/ade04d",
    field: ([x, y, z], b) => [
      Math.sin(y) - b * x,
      Math.sin(z) - b * y,
      Math.sin(x) - b * z,
    ],
  },
  {
    name: "Dadras",
    kind: "Coupled feedback",
    symbol: "b",
    parameter: "Coupling",
    range: [2.45, 2.95, 0.01],
    value: 2.7,
    step: 0.012,
    burn: 1400,
    center: [0, 0, 0],
    size: 13,
    seed: [1, 1, 1],
    yaw: 14,
    pitch: 34,
    shape: "Several tightly wound lobes connected by broad, folded arcs.",
    explore:
      "Here the effect of one coordinate depends on a second. Multiply y by z and even a change of sign can reverse the push on x. Repeated stretching and folding make neighboring paths difficult to follow.",
    tryIt:
      "Change b in small increments. It controls how strongly the product yz steers x. Look at the bridges between the lobes.",
    equations: ["ẋ = y − ax + byz", "ẏ = cy − xz + z", "ż = dxy − ez"],
    definitions:
      "a = 3 and e = 9 damp x and z. c = 1.7 amplifies y. b scales the yz interaction and d = 2 scales xy. This is a synthetic nonlinear flow.",
    url: "https://chaos1.la.asu.edu/~ylai1/papers/PNAS_2025_ZGHHL.pdf#page=16",
    field: ([x, y, z], b) => [
      y - 3 * x + b * y * z,
      1.7 * y - x * z + z,
      2 * x * y - 9 * z,
    ],
  },
  {
    name: "Clifford",
    kind: "Discrete map",
    symbol: "a",
    parameter: "Angular frequency",
    range: [-1.95, -1.45, 0.01],
    value: -1.7,
    step: 0,
    burn: 128,
    center: [0, 0, 0],
    size: 2.5,
    seed: [0.1, 0.1, 0],
    yaw: 0,
    pitch: 0,
    shape: "A flat filigree of overlapping bands with fine ridges.",
    explore:
      "Start with a dot. Two trigonometric expressions tell you where to place the next one. Repeat. Places visited often become luminous ridges. The dot jumps between positions without traveling along a connecting curve.",
    tryIt:
      "Move a to change how quickly the sine and cosine in the first rule oscillate. Rotate to see the plane edge-on. There is no hidden third coordinate.",
    equations: ["xₙ₊₁ = sin(ayₙ) + c cos(axₙ)", "yₙ₊₁ = sin(bxₙ) + d cos(byₙ)"],
    definitions:
      "Both outputs use the same old pair. a and b = 1.3 set angular frequencies, c = −0.1 and d = −1.2 weight the cosine terms. We display (x, 0, y) so the map faces the camera.",
    url: "https://paulbourke.net/fractals/clifford/index.html",
    field: ([x, y], a) => [
      Math.sin(a * y) - 0.1 * Math.cos(a * x),
      Math.sin(1.3 * x) - 1.2 * Math.cos(1.3 * y),
      0,
    ],
  },
];
export const counts = [16384, 65536, 262144, 1048576];
export const samples = 256;
export function advance(s, p, v, h = s.step) {
  if (!h) return s.field(p, v);
  const at = (k, t) => p.map((x, i) => x + t * k[i]);
  const a = s.field(p, v),
    b = s.field(at(a, h / 2), v),
    c = s.field(at(b, h / 2), v),
    d = s.field(at(c, h), v);
  return p.map((x, i) => x + (h * (a[i] + 2 * b[i] + 2 * c[i] + d[i])) / 6);
}
export function start(s, i) {
  return s.seed.map(
    (x, j) =>
      (s.name === "Thomas" && i % 2 ? -1 : 1) *
      (x +
        (((i * [73, 151, 199][j]) % 257) / 257) * 0.05 +
        Math.floor(i / 257) * 0.00001),
  );
}
export function project(s, [x, y, z]) {
  return (s.step ? [x, y, z] : [x, 0, y]).map(
    (n, i) => (n - s.center[i]) / s.size,
  );
}
export function defaults(id = 0) {
  const s = systems[id];
  return {
    id,
    v: s.value,
    yaw: s.yaw,
    pitch: s.pitch,
    zoom: 1,
    depth: 0.22,
    quality: 2,
    phase: 255,
  };
}
export function restore(hash) {
  const params = new URLSearchParams(hash.slice(1));
  const id = Math.max(
    0,
    systems.findIndex((s) => s.name === params.get("system")),
  );
  const cfg = defaults(id);
  for (const [k, [a, b]] of Object.entries({
    v: systems[id].range,
    yaw: [-180, 180],
    pitch: [-90, 90],
    zoom: [0.5, 2],
    depth: [0, 0.4],
    quality: [0, 3],
    phase: [0, 255],
  })) {
    const n = Number(params.get(k));
    if (params.get(k) && Number.isFinite(n) && n >= a && n <= b)
      cfg[k] = ["quality", "phase"].includes(k) ? Math.round(n) : n;
  }
  return cfg;
}
export function encode({ id, ...rest }) {
  return "#" + new URLSearchParams({ system: systems[id].name, ...rest });
}
