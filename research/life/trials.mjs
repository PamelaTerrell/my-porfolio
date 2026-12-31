// Run with Node 22 from the project root. Writes JSON to stdout only.
import { recipe } from "../../src/life/config.js";
import { create, tick, edit, measure } from "../../src/life/model.js";
import { comparison, pairs } from "../../src/life/pairs.js";
const seeds = [
  31415, 6281, 172903, 850662, 392071, 564712, 93055, 769318, 467291, 236884,
  909142, 685621,
];
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const sd = (a) => Math.sqrt(mean(a.map((x) => (x - mean(a)) ** 2)));
function advance(w, t) {
  while (w.t < t) tick(w);
  return w;
}
function run(id, seed, params = {}) {
  const c = recipe(id);
  return create({ ...c, seed, p: { ...c.p, ...params } });
}
const results = {
  seeds,
  pairs,
  rules: [],
  boundaries: [],
  convergence: [],
  uniform: [],
  selection: [],
  recovery: [],
  motion: [],
  gallery: [],
};
for (const pattern of [0, 1, 2, 3])
  for (const wrap of [0, 1]) {
    const w = run(0, 31415, { pattern, wrap }),
      seen = new Map();
    let repeat = null;
    for (let i = 0; i <= 256; i++) {
      const key = Buffer.from(w.s.a).toString("base64");
      if (!repeat && seen.has(key)) repeat = [seen.get(key), i - seen.get(key)];
      seen.set(key, i);
      if (i < 256) tick(w);
    }
    results.boundaries.push({
      pattern,
      wrap,
      repeat,
      live: measure(w).stats["Live cells"],
    });
  }
for (const dt of [10, 5, 2, 1]) {
  const w = advance(run(2, 31415, { dt, start: 2 }), 400 / dt);
  results.uniform.push({
    dt,
    at4: measure(w).value,
    next: measure(advance(w, w.t + 1)).value,
  });
}
for (const seed of seeds) {
  for (const rule of [0, 1, 3])
    for (const wrap of [0, 1]) {
      const w = run(0, seed, { pattern: 4, rule, wrap });
      const initial = measure(w).value;
      advance(w, 60);
      const density = measure(w).value,
        cells = w.s.a.slice();
      advance(w, 62);
      results.rules.push({
        seed,
        rule,
        wrap,
        initial,
        density,
        repeat2: cells.every((x, i) => x === w.s.a[i]),
      });
    }
  for (const id of [1, 3])
    for (const choice of [0, 1, 2]) {
      const cfg = comparison(id, seed, choice, 0)[1],
        w = create(cfg);
      const row = { id, seed, choice };
      for (const t of [0, 60, 120]) {
        const { stats } = measure(advance(w, t));
        const a = w.s.a,
          bins = Array(100).fill(0);
        for (let i = 0; i < a.length; i += 6)
          bins[Math.floor(a[i] * 10) + 10 * Math.floor(a[i + 1] * 10)]++;
        row[t] = {
          alignment: stats.Alignment,
          neighbors: stats["Mean neighbors"],
          occupied: bins.filter(Boolean).length,
          speed: stats["Speed × 1000"],
        };
      }
      results.motion.push(row);
    }
  for (const pressure of [0, 80])
    for (const mutation of [0, 10]) {
      const w = run(4, seed, { pressure, mutation }),
        start = measure(w).value;
      advance(w, 30);
      results.selection.push({
        seed,
        pressure,
        mutation,
        start,
        mean: measure(w).value,
        drift: Math.abs(measure(w).value - start),
        spread: sd(w.s.traits),
        gap: measure(w).stats["Mean gap"],
      });
    }
  for (const mutation of [0, 12])
    for (const shock of [false, true]) {
      const w = advance(run(5, seed, { mutation }), 35),
        count = () => w.s.agents.length;
      const row = {
        seed,
        mutation,
        shock,
        before: count(),
        minimum: Infinity,
        returnStep: null,
      };
      if (shock) edit(w, [35, "shock", 1]);
      let below = false;
      for (let t = 36; t <= 240; t++) {
        tick(w);
        row.minimum = Math.min(row.minimum, count());
        if (count() < row.before) below = true;
        if (below && count() >= row.before && row.returnStep === null)
          row.returnStep = t;
        if ([60, 100, 240].includes(t)) row[t] = count();
      }
      const founders = new Set(
        run(5, seed, { mutation }).s.agents.map((a) => a.trait),
      );
      results.recovery.push({
        ...row,
        depth: measure(w).stats["Max descent"],
        novel: count()
          ? mean(w.s.agents.map((a) => +!founders.has(a.trait)))
          : null,
      });
    }
  if (seeds.indexOf(seed) < 6) {
    let previous;
    for (const dt of [1, 2, 5, 10]) {
      const w = run(2, seed, { dt });
      const at2 = measure(advance(w, 200 / dt)).value;
      advance(w, 400 / dt);
      const a = w.s.a;
      results.convergence.push({
        seed,
        dt,
        at2,
        at4: mean(a),
        active: a.filter((x) => x > 0.1).length,
        mae: previous
          ? mean(Array.from(a, (x, i) => Math.abs(x - previous[i])))
          : 0,
      });
      if (!previous) previous = a.slice();
    }
  }
}
for (const mu of [100, 120, 150, 180, 210])
  for (const width of [18, 24, 32, 40]) {
    const w = advance(run(2, 31415, { mu, width, dt: 5 }), 120);
    results.gallery.push({
      mu,
      width,
      mean: measure(w).value,
      active: w.s.a.filter((x) => x > 0.1).length,
    });
  }
console.log(JSON.stringify(results, null, 2));
