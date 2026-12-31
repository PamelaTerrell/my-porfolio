export const tau = 2 * Math.PI;
export const waves = [
  "Sine",
  "Square",
  "Triangle",
  "Sawtooth",
  "Beats",
  "AM",
  "FM",
  "Glass",
];
export const names = [
  "Harmonic geometry",
  "Oscillators",
  "Vibration",
  "Fourier",
  "Interference",
  "Connections",
];
export const titles = [
  "Harmonic Echo",
  "The Architecture of Frequency",
  "Resonance",
  "The Anatomy of Sound",
  "The Geometry of Silence",
  "Correspondences",
];
export const links = ["Lorenz", "Gray–Scott", "Clifford torus", "Emergence"];
export const base = (id = 0) => ({
  id,
  f: id === 0 ? 110 : 220,
  amp: 80,
  phase: id === 0 ? 55 : 0,
  wave: 0,
  rate: 4,
  depth: 55,
  a: 3,
  b: 2,
  irr: 0,
  space: 1,
  threads: 1,
  turn: 24,
  m: 3,
  n: 5,
  mix: -100,
  plate: 0,
  grain: 12,
  second: 220,
  gain: 100,
  x: 24,
  y: 50,
  X: 76,
  Y: 50,
  plane: 0,
  link: 0,
  odd: Array(8).fill(100),
  terms: 4,
});
export const encode = (c) => "#tone1=" + encodeURIComponent(JSON.stringify(c));
export function decode(hash) {
  if (!hash.startsWith("#tone1=") || hash.length > 1600) throw Error();
  const x = JSON.parse(decodeURIComponent(hash.slice(7))),
    c = base();
  const ranges = {
    id: [0, 5],
    f: [80, 660],
    amp: [0, 100],
    phase: [0, 360],
    wave: [0, 7],
    rate: [1, 40],
    depth: [0, 100],
    a: [1, 7],
    b: [1, 7],
    irr: [0, 1],
    space: [0, 1],
    threads: [0, 1],
    turn: [-180, 180],
    m: [1, 6],
    n: [1, 6],
    mix: [-100, 100],
    plate: [0, 1],
    grain: [0, 20],
    second: [80, 660],
    gain: [0, 100],
    x: [0, 100],
    y: [0, 100],
    X: [0, 100],
    Y: [0, 100],
    plane: [0, 1],
    link: [0, 3],
    terms: [1, 8],
  };
  for (const [k, [lo, hi]] of Object.entries(ranges)) {
    if (!Number.isInteger(x[k]) || x[k] < lo || x[k] > hi) throw Error();
    c[k] = x[k];
  }
  if (
    !Array.isArray(x.odd) ||
    x.odd.length !== 8 ||
    !x.odd.every((v) => Number.isInteger(v) && v >= 0 && v <= 100)
  )
    throw Error();
  c.odd = x.odd;
  return c;
}
export function modeHz(c) {
  const k = (c.m * c.m + c.n * c.n) / 2;
  return 60 * (c.plate ? k : Math.sqrt(k));
}
export function ratio(c) {
  return c.irr ? Math.SQRT2 : c.b;
}
export function mode(c, x, y) {
  const s = (n, z) => Math.sin(Math.PI * n * z);
  return (
    (s(c.m, x) * s(c.n, y) + (c.mix / 100) * s(c.n, x) * s(c.m, y)) /
    (1 + Math.abs(c.mix) / 100)
  );
}
// Phase delays use a four metre field with an assumed speed of 343 m/s.
export function delays(c, x, y) {
  return c.plane
    ? [(4 * x) / 343, (4 * (1 - x)) / 343]
    : [
        (4 * Math.hypot(x - c.x / 100, y - c.y / 100)) / 343,
        (4 * Math.hypot(x - c.X / 100, y - c.Y / 100)) / 343,
      ];
}
export function interference(c, t, d) {
  return (
    (Math.sin(tau * c.f * (t - d[0])) +
      (c.gain / 100) *
        Math.sin(tau * (c.second * (t - d[1]) + c.phase / 360))) /
    2
  );
}
export function oddSeries(c, p) {
  let sum = 0;
  for (let i = 0; i < c.terms; i++)
    sum += (c.odd[i] / (100 * (2 * i + 1))) * Math.sin((2 * i + 1) * p);
  return sum;
}
// Compile one instrument when its parameters change. t is seconds.
export function voice(c, sr, control) {
  const phi = (tau * c.phase) / 360,
    omega = tau * c.f,
    beta = tau * c.rate,
    depth = c.depth / 100;
  const center = delays(c, 0.5, 0.5),
    freq = modeHz(c);
  const partials = [];
  let norm = 0;
  for (let k = 1; k <= 31 && k * c.f < sr * 0.48; k++) {
    if (c.wave !== 3 && k % 2 === 0) continue;
    const weight = c.wave === 2 ? Math.sin((k * Math.PI) / 2) / (k * k) : 1 / k;
    partials.push([k, weight]);
    norm += Math.abs(weight);
  }
  const sum =
    c.odd.slice(0, c.terms).reduce((a, b, i) => a + b / (2 * i + 1), 0) / 100;
  function value(t) {
    const p = omega * t,
      h = p + phi;
    if (c.id === 0)
      return (Math.sin(c.a * p) + Math.sin(ratio(c) * p + phi)) / 2;
    if (c.id === 2)
      return c.m === c.n && c.mix === -100 ? 0 : Math.sin(tau * freq * t);
    if (c.id === 3) return oddSeries(c, h) / Math.max(1, sum);
    if (c.id === 4) return interference(c, t, center);
    if (c.id === 5) {
      if (c.link === 3)
        return (Math.sin(p) + depth * Math.sin(c.a * p + phi)) / (1 + depth);
      if (c.link === 1) return Math.sin(h);
      // Periodic interpolation of the sonification trajectory.
      const pos = (((t * c.rate) / 16) % 1) * control.length,
        i = Math.floor(pos);
      const z =
        control[i] +
        (control[(i + 1) % control.length] - control[i]) * (pos - i);
      return Math.sin(p + depth * 10 * z);
    }
    if (c.wave === 0) return Math.sin(h);
    if (c.wave === 4) return (Math.sin(p) + Math.sin(h + beta * t)) / 2;
    if (c.wave === 5)
      return (Math.sin(h) * (1 + depth * Math.sin(beta * t))) / (1 + depth);
    if (c.wave === 6) return Math.sin(h + depth * 3 * Math.sin(beta * t));
    if (c.wave === 7)
      return (
        0.5 * Math.sin(h) +
        0.3 * Math.sin(1.414 * p + phi) +
        0.2 * Math.sin(2.71 * p + depth * Math.sin(beta * t))
      );
    let total = 0;
    for (let j = 0; j < partials.length; j++) {
      const [k, w] = partials[j];
      total += w * Math.sin(k * h);
    }
    return total / norm;
  }
  return (t) => (c.amp / 100) * value(t);
}
