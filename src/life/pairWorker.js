import { pairedRun } from "./pairedRun";
let advance;
self.onmessage = ({ data: { id, seed, choice, step } }) => {
  advance ??= pairedRun(id, seed, choice);
  self.postMessage(advance(step));
};
