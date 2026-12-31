// Run from project root. All windows use end-of-step values.
import { readFileSync } from "node:fs";
import { create, edit, tick, measure } from "../../src/life/model.js";
import { recipe } from "../../src/life/config.js";
const { seeds } = JSON.parse(
  readFileSync(new URL("./trials.json", import.meta.url)),
);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const protocol = {
  seeds,
  warmup: 1200,
  window: 100,
  cut: 0.75,
  follow: 500,
  tolerance: 0.05,
  rows: [],
};
for (const seed of seeds) {
  const worlds = [false, true].map(() => create({ ...recipe(5), seed }));
  const windows = [],
    post = [];
  for (let t = 1; t <= 1700; t++) {
    if (t === 1201) edit(worlds[1], [1200, "shock", 1]);
    worlds.forEach(tick);
    const [a, b] = worlds.map((w) => measure(w).stats);
    if (t <= 1200) {
      if (a.Population !== b.Population || a.Food !== b.Food)
        throw Error("Unmatched start");
      const i = Math.floor((t - 1) / 100);
      windows[i] ??= { population: [], food: [], trait: [] };
      windows[i].population.push(a.Population);
      windows[i].food.push(a.Food);
      windows[i].trait.push(a["Mean trait"]);
    } else post.push([a.Population, b.Population]);
  }
  const blocks = windows.map((w) =>
    Object.fromEntries(Object.entries(w).map(([k, v]) => [k, mean(v)])),
  );
  const stable = (key) => {
    const v = blocks.slice(-3).map((b) => b[key]);
    return Math.max(...v) - Math.min(...v) <= 0.05 * mean(v);
  };
  const baseline = mean(blocks.slice(-3).map((b) => b.population));
  const gap = post.map(([a, b]) => b - a);
  const returnIndex = gap.findIndex(
    (_, i) =>
      i >= 50 &&
      i <= 450 &&
      gap.slice(i, i + 50).every((x) => Math.abs(x) <= baseline * 0.1),
  );
  protocol.rows.push({
    seed,
    blocks,
    baseline,
    popStable: stable("population"),
    foodStable: stable("food"),
    early: mean(gap.slice(0, 50)),
    late: mean(gap.slice(-100)),
    withinBandFrom: returnIndex < 0 ? null : returnIndex + 1,
    post,
  });
}
console.log(JSON.stringify(protocol));
