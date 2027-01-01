import { create, edit, historyLength, tick } from "./model.js";

// Both the lab and the paired viewer apply edits before the following update.
export function replay(cfg, progress) {
  const world = create(cfg);
  let cursor = 0;
  let last = performance.now();
  for (;;) {
    while (cfg.events[cursor]?.[0] === world.t)
      edit(world, cfg.events[cursor++]);
    if (world.t === cfg.t) return world;
    // Earlier measurements would leave the chart before the first frame.
    tick(world, cfg.t - world.t <= historyLength);
    if (progress && world.t % 4 === 0 && performance.now() - last >= 150) {
      progress(world.t);
      last = performance.now();
    }
  }
}
