import { grid, life, smooth } from "./grid.js";
import { flock, motion, initialNeighborhood } from "./motion.js";
import { world, offspring, ecology, shock } from "./ecology.js";
export function generator(seed) {
  let state = seed;
  return () =>
    (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
}
export function create({ id, seed, p }) {
  const rng = generator(seed);
  const s =
    id === 0 || id === 2
      ? grid(p, rng)
      : id === 1 || id === 3
        ? flock(p, rng)
        : id === 4
          ? { traits: Array.from({ length: p.capacity }, rng) }
          : world(p, rng);
  if (id === 4) s.neutral = s.traits.slice();
  return {
    id,
    p: { ...p },
    s,
    t: 0,
    rng,
    other: generator((seed ^ 0x5236) >>> 0),
    history: [],
  };
}
export function edit(w, [, key, x]) {
  const { s, p } = w;
  if (key === "shock") shock(s);
  else if (key === "cell") {
    s.a[x] = s.a[x] ? 0 : 1;
    s.age[x] = 0;
  } else {
    p[key] = x;
    if (!w.t && key === "radius" && (w.id === 1 || w.id === 3))
      initialNeighborhood(s, p);
  }
}
const sum = (a) => a.reduce((acc, x) => acc + x, 0);
export function distribution(arr) {
  const bins = Array(12).fill(0);
  for (const x of arr) bins[Math.min(11, Math.floor(x * 12))]++;
  return bins;
}
export function measure({ s, p, id }) {
  if (id === 0 || id === 2) {
    const mass = sum(s.a),
      density = mass / s.a.length;
    return {
      value: density,
      stats: {
        [id === 0 ? "Live cells" : "Total state"]: mass,
        "Mean state": density,
        Sites: s.a.length,
      },
    };
  }
  if (id === 1 || id === 3) {
    const v = [0, 0, 0],
      n = p.count;
    let speed = 0;
    for (let i = 3; i < s.a.length; i += 6) {
      const norm = Math.hypot(s.a[i], s.a[i + 1], s.a[i + 2]);
      if (norm) for (let j = 0; j < 3; j++) v[j] += s.a[i + j] / norm;
      speed += norm;
    }
    const align = Math.hypot(...v) / n;
    return {
      value: id === 1 ? align : s.crowded,
      stats: {
        Agents: n,
        Alignment: align,
        "Mean neighbors": s.neighbors,
        "≥4 nearby %": 100 * s.crowded,
        "Speed × 1000": (1000 * speed) / n,
        "Per 0.1 box": n * (p.dim ? 0.001 : 0.01),
      },
    };
  }
  const arr = id === 4 ? s.traits : s.agents.map((a) => a.trait);
  const avg = arr.length ? sum(arr) / arr.length : 0;
  const bins = distribution(arr);
  if (id === 4)
    return {
      value: avg,
      bins,
      baseline: distribution(s.neutral),
      stats: {
        Population: arr.length,
        "Mean trait": avg,
        "Neutral mean": sum(s.neutral) / s.neutral.length,
        "Mean gap":
          sum(arr.map((x) => Math.abs(x - p.target / 100))) / arr.length,
      },
    };
  const a = s.agents.filter((x) => !x.type).length,
    b = arr.length - a;
  const types = [a, b].filter(Boolean).map((k) => k / arr.length);
  return {
    value: arr.length / 900,
    bins,
    stats: {
      Population: arr.length,
      "Near / far": a + " / " + b,
      Food: sum(s.food),
      "Births / step": s.births,
      "Deaths / step": s.deaths,
      "Mean trait": avg,
      "Agents / site": arr.length / s.food.length,
      "Diversity · bits": -sum(types.map((x) => x * Math.log2(x))),
      "Max descent": Math.max(0, ...s.agents.map((x) => x.gen)),
    },
  };
}
export const historyLength = 96;

export function tick(w, recordHistory = true) {
  const { s, p, id, rng } = w;
  if (id === 0) life(s, p);
  if (id === 1 || id === 3) motion(s, p, id === 3);
  if (id === 2) smooth(s, p);
  if (id === 4) {
    s.traits = offspring(s.traits, p, rng);
    s.neutral = offspring(s.neutral, { ...p, pressure: 0 }, w.other);
  }
  if (id === 5) ecology(s, p, rng);
  w.t++;
  if (!recordHistory) return;
  const m = measure(w);
  w.history.push([m.value, m.stats["Neutral mean"] ?? 0, m.bins]);
  if (w.history.length > historyLength) w.history.shift();
}
export function snapshot(w) {
  const { s, id, t, p, history } = w;
  const { b, taps, ...data } = s;
  return { s: data, id, t, p, history, ...measure(w) };
}
