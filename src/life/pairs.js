import { recipe, modelVersion } from "./config.js";

// Both arms share the same seed and all initialization parameters.
export const reciprocal = {
  count: 420,
  k1: 90,
  k3: 90,
  k2: -60,
  k6: -60,
  k5: -60,
  k7: -60,
};
export const local = { count: 420, wind: 0, obstacle: 0 };
export const pairs = [
  { base: { pattern: 4 }, key: "rule", options: [0, 1, 3], end: 60 },
  {
    base: { ...local, align: 0 },
    key: "align",
    options: [0, 48, 100],
    end: 120,
  },
  { base: { dt: 10 }, key: "dt", options: [10, 5, 2], end: 40 },
  { base: reciprocal, key: "k3", options: [90, 0, -90], end: 120 },
  { base: { pressure: 0 }, key: "pressure", options: [0, 40, 80], end: 30 },
  { base: {}, key: "shock", options: [0, 15, 35], end: 100 },
];
export function comparison(id, seed, choice, step) {
  const { base, key, options } = pairs[id];
  return [0, choice].map((index) => {
    const cfg = recipe(id);
    cfg.seed = seed;
    Object.assign(cfg.p, base);
    const value = options[index];
    if (key === "shock") {
      if (value && step > value) cfg.events.push([value, "shock", 1]);
    } else cfg.p[key] = value;
    cfg.t = id === 2 ? step * (10 / value) : step;
    return cfg;
  });
}

export function pairLink(id, seed, choice, step) {
  return (
    "#conditions-v" + modelVersion + "=" + [id, seed, choice, step].join(".")
  );
}
export function readPair(hash) {
  const match =
    /^#conditions(?:-v1)?=([0-5])\.([1-9]\d{0,5})\.([012])\.(\d{1,3})$/.exec(
      hash,
    );
  if (!match || modelVersion !== 1) return null;
  const [id, seed, choice, step] = match.slice(1).map(Number);
  return step <= pairs[id].end ? { id, seed, choice, step } : null;
}

export const observables = [
  "Live cells",
  "Alignment",
  "Mean state",
  "Speed × 1000",
  "Mean gap",
  "Population",
];
