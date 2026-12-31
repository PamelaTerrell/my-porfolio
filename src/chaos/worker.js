import { systems, start, advance, project, samples } from "./systems.mjs";
self.onmessage = ({ data: { id, v, count } }) => {
  const s = systems[id],
    points = new Float32Array(count * 4);
  for (let i = 0; i < count / samples; i++) {
    let p = start(s, i);
    for (let j = 0; j < s.burn + samples; j++) {
      p = advance(s, p, v);
      if (j >= s.burn)
        points.set(
          [...project(s, p), j - s.burn],
          (i * samples + j - s.burn) * 4,
        );
    }
  }
  self.postMessage(points, [points.buffer]);
};
