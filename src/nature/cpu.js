import { step } from "./model.mjs";
let src, dst;
self.onmessage = ({ data: { field, n, rates, steps } }) => {
  if (field) {
    src = field;
    dst = new Float32Array(src.length);
  }
  for (let j = 0; j < steps; j++) {
    step(src, dst, n, rates);
    const temp = src;
    src = dst;
    dst = temp;
  }
  const out = src.slice();
  self.postMessage(out, [out.buffer]);
};
