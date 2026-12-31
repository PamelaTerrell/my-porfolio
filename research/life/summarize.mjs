import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(new URL("./trials.json", import.meta.url)));
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const round = (x) => +x.toFixed(5);
function table(rows, keys, metrics, compare) {
  const groups = new Map();
  for (const row of rows) {
    const name = keys.map((k) => row[k]).join("/");
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(row);
  }
  for (const [name, group] of groups) {
    const values = metrics.map((k) => round(mean(group.map((x) => +x[k]))));
    console.log(
      keys.join("/"),
      name,
      group.length,
      metrics.join("/"),
      values.join("/"),
    );
    if (compare) {
      const [key, base, metric] = compare;
      if (group[0][key] === base) continue;
      const diffs = group.map(
        (x) =>
          x[metric] -
          rows.find(
            (y) =>
              y.seed === x.seed &&
              y[key] === base &&
              keys.every((k) => k === key || x[k] === y[k]),
          )[metric],
      );
      console.log(
        "paired",
        metric,
        round(mean(diffs)),
        round(Math.min(...diffs)),
        round(Math.max(...diffs)),
        diffs.filter((x) => x > 0).length,
        "positive",
      );
    }
  }
}
console.log(d.boundaries, d.uniform);
table(
  d.rules,
  ["rule", "wrap"],
  ["density", "repeat2"],
  ["wrap", 0, "density"],
);
table(d.convergence, ["dt"], ["at2", "at4", "active", "mae"]);
for (const id of [1, 3]) {
  const rows = d.motion
    .filter((x) => x.id === id)
    .map((x) => ({ ...x, ...x[120], start: x[0].occupied }));
  table(
    rows,
    ["choice"],
    ["start", "occupied", "alignment", "neighbors", "speed"],
    ["choice", 0, id === 1 ? "alignment" : "occupied"],
  );
}
table(
  d.selection,
  ["pressure", "mutation"],
  ["mean", "spread", "gap", "drift"],
  ["pressure", 0, "gap"],
);
table(
  d.recovery.map((x) => ({ ...x, returned: x.returnStep !== null })),
  ["mutation", "shock"],
  ["before", "minimum", 60, 100, 240, "returned", "depth", "novel"],
  ["shock", false, 60],
);
console.log("extinctions", d.recovery.filter((x) => !x[240]).length);
console.log(
  "illustrative",
  d.motion.filter((x) => x.seed === 31415).map((x) => [x.id, x.choice, x[120]]),
  d.gallery.filter((x) => x.active === 0),
);
