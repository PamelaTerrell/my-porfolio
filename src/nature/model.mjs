export const presets = [
  [
    "Labyrinths",
    0.0545,
    0.062,
    "Islands",
    3200,
    "Follow the narrow channels. Two growing fronts can curve away from one another and leave a passage between them.",
  ],
  [
    "Spots",
    0.035,
    0.065,
    "Islands",
    3300,
    "Watch individual bright regions. Some shrink while others stretch and separate.",
  ],
  [
    "Stripes",
    0.03,
    0.059,
    "Islands",
    2600,
    "Look for long bands that remain roughly the same distance apart.",
  ],
  [
    "Branches",
    0.042,
    0.061,
    "Center",
    3000,
    "Watch a single disturbance spread. Look for tips that widen and split.",
  ],
  [
    "Coral",
    0.0545,
    0.062,
    "Center",
    4800,
    "Follow the edge of the colony. The comparison with coral describes its shape only.",
  ],
  [
    "Cells",
    0.026,
    0.055,
    "Islands",
    370,
    "Inspect the dark spaces that expanding fronts enclose.",
  ],
  [
    "Turbulence",
    0.022,
    0.051,
    "Islands",
    700,
    "Look for broken rings that repeatedly reorganize. A single still can hide continual change.",
  ],
];
export const sizes = [96, 144, 192, 256, 384];
export const seeds = ["Center", "Islands", "Ring", "Uniform"];
export const rates = [
  ["Feed · F", 0.01, 0.08, 0.0005],
  ["Removal · k", 0.04, 0.07, 0.0005],
  ["Diffusion · U", 0.11, 0.2, 0.005],
  ["Diffusion · V", 0.04, 0.1, 0.005],
];
export const palettes = ["Glacial", "Nacre", "Copper"];
export const views = ["Lens", "Plane", "Sculpture"];
export const maxStep = 24000;
export function recipe(i = 0, n = 192) {
  const [, f, k, seed, t] = presets[i];
  return {
    i,
    n,
    seed,
    initial: [f, k, 0.16, 0.08],
    events: [],
    t,
    palette: 0,
    view: 0,
    angle: 24,
    speed: 12,
  };
}
export function encode(c) {
  return "#rd1=" + encodeURIComponent(JSON.stringify(c));
}
const integer = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const valid = (r) =>
  Array.isArray(r) &&
  r.length === 4 &&
  r.every((x, i) => Number.isFinite(x) && x >= rates[i][1] && x <= rates[i][2]);
export function decode(hash) {
  if (!hash.startsWith("#rd1=") || hash.length > 8000)
    throw Error("Invalid record");
  const { i, n, seed, initial, events, t, palette, view, angle, speed } =
    JSON.parse(decodeURIComponent(hash.slice(5)));
  let last = 0;
  if (
    !integer(i, 0, presets.length - 1) ||
    !sizes.includes(n) ||
    !seeds.includes(seed) ||
    !valid(initial) ||
    !integer(t, 0, maxStep) ||
    !integer(palette, 0, 2) ||
    !integer(view, 0, 2) ||
    !integer(angle, -180, 180) ||
    !integer(speed, 1, 32) ||
    !Array.isArray(events) ||
    events.length > 48
  )
    throw Error("Invalid settings");
  for (const e of events) {
    if (
      !Array.isArray(e) ||
      !integer(e[0], last, t) ||
      !(
        (e.length === 2 && valid(e[1])) ||
        (e.length === 3 && integer(e[1], 0, n - 1) && integer(e[2], 0, n - 1))
      )
    )
      throw Error("Invalid event");
    last = e[0];
  }
  return { i, n, seed, initial, events, t, palette, view, angle, speed };
}
export function currentRates(c) {
  return c.events.findLast((e) => e.length === 2)?.[1] ?? c.initial;
}
export function disturb(a, n, cx, cy) {
  for (let y = -5; y <= 5; y++)
    for (let x = -5; x <= 5; x++) {
      if (x * x + y * y > 25) continue;
      const p = 2 * (((cy + y + n) % n) * n + ((cx + x + n) % n));
      a[p] = 0.5;
      a[p + 1] = 0.25;
    }
}
export function initialize(n, seed) {
  const a = new Float32Array(2 * n * n);
  for (let i = 0; i < a.length; i += 2) a[i] = 1;
  // A fixed generator keeps the initial islands and small perturbations repeatable.
  let state = 271828;
  const random = () =>
    (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
  const mid = n / 2;
  if (seed === "Center") disturb(a, n, mid, mid);
  if (seed === "Ring")
    for (let j = 0; j < 32; j++)
      disturb(
        a,
        n,
        Math.round(mid + 0.19 * n * Math.cos((j * Math.PI) / 16)),
        Math.round(mid + 0.19 * n * Math.sin((j * Math.PI) / 16)),
      );
  if (seed === "Islands")
    for (let j = 0; j < Math.ceil((n * n) / 650); j++)
      disturb(a, n, Math.floor(n * random()), Math.floor(n * random()));
  for (let j = 1; j < a.length; j += 2)
    if (a[j]) a[j] += (random() - 0.5) * 0.04;
  return a;
}

// One explicit Euler step. Cell spacing is one. The two arrays must be distinct.
export function step(src, dst, n, [feed, kill, du, dv], dt = 1) {
  const w = n * 2;
  for (let y = 0; y < n; y++) {
    const row = y * w,
      up = y === 0 ? (n - 1) * w : row - w,
      down = y === n - 1 ? 0 : row + w;
    for (let x = 0; x < w; x += 2) {
      const p = row + x,
        l = x === 0 ? row + w - 2 : p - 2,
        r = x === w - 2 ? row : p + 2;
      const u = src[p],
        v = src[p + 1];
      // Four neighbors minus four copies of the center measure local imbalance.
      const lapU = src[l] + src[r] + src[up + x] + src[down + x] - 4 * u;
      const lapV =
        src[l + 1] + src[r + 1] + src[up + x + 1] + src[down + x + 1] - 4 * v;
      const reaction = u * v * v;
      dst[p] = u + dt * (du * lapU - reaction + feed * (1 - u));
      dst[p + 1] = v + dt * (dv * lapV + reaction - (feed + kill) * v);
    }
  }
}
