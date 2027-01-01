// From the entrance branch root: node scripts/entrance-samples.mjs
import { writeFileSync } from "node:fs";
import { systems, advance } from "../src/chaos/systems.mjs";
import { recipe, initialize, step } from "../src/nature/model.mjs";
import { create, tick } from "../src/life/model.js";
import { recipe as particle } from "../src/life/config.js";

const s = systems[0];
let point = s.seed;
const path = [];
for (let i = 0; i < s.burn + 6400; i++) {
  point = advance(s, point, s.value);
  if (i >= s.burn)
    path.push(...point.map((v, j) => Math.round((v - s.center[j]) * 4 + 128)));
}
const lab = recipe(0, 96);
let field = initialize(lab.n, lab.seed),
  next = field.slice();
for (let t = 0; t < lab.t; t++) {
  step(field, next, lab.n, lab.initial);
  [field, next] = [next, field];
}
const pattern = Array.from(
  field.filter((_, i) => i % 2),
  (v) => Math.round(500 * v),
);
const world = create(particle(3)),
  tracks = [];
while (world.t < 96) {
  tick(world);
  if (world.t >= 80 && world.t % 2 === 0)
    for (let j = 0; j < world.s.a.length; j += 6)
      tracks.push(
        Math.round(world.s.a[j] * 255),
        Math.round(world.s.a[j + 1] * 255),
      );
}
const lines = [path, pattern, tracks].map((values) => {
  if (values.some((v) => !Number.isInteger(v) || v < 0 || v > 255))
    throw Error("Invalid quantized sample");
  return Buffer.from(values).toString("base64");
});
writeFileSync("src/site/entrance-samples.txt", lines.join("\n") + "\n");
