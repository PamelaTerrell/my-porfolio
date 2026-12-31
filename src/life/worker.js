import { edit, tick, snapshot } from "./model";
import { replay } from "./replay";
let w;
self.onmessage = ({ data: { init, event, steps } }) => {
  if (init) {
    w = replay(init, (progress) => self.postMessage({ progress }));
  } else {
    if (event) edit(w, [w.t, ...event]);
    for (let i = 0; i < (steps ?? 0); i++) tick(w);
  }
  self.postMessage(snapshot(w));
};
