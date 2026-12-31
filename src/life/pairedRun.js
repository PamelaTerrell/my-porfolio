import { comparison, pairs, observables } from "./pairs.js";
import { create, edit, measure, snapshot, tick } from "./model.js";

// A beat is one shared time interval. Only two scalars per beat are retained.
export function pairedRun(id, seed, choice) {
  const worlds = comparison(id, seed, choice, 0).map(create);
  const values = () => worlds.map((w) => measure(w).stats[observables[id]]);
  const trace = [values()];
  return (step) => {
    if (
      !Number.isInteger(step) ||
      step < trace.length - 1 ||
      step > pairs[id].end
    )
      throw Error("Invalid comparison step");
    while (trace.length <= step) {
      const targets = comparison(id, seed, choice, trace.length);
      worlds.forEach((w, i) => {
        const cfg = targets[i];
        while (w.t < cfg.t) {
          for (const event of cfg.events) if (event[0] === w.t) edit(w, event);
          tick(w);
        }
      });
      trace.push(values());
    }
    return { step, frames: worlds.map(snapshot), trace: trace.slice() };
  };
}
