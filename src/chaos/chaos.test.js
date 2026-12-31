import { test, expect } from "vitest";
import {
  systems,
  advance,
  defaults,
  encode,
  restore,
  start,
  project,
} from "./systems.mjs";
test.each(systems)("bounded sample and repeatable recipe for $name", (s) => {
  const id = systems.indexOf(s);
  const state = { ...defaults(id), zoom: 1.4, yaw: -95, phase: 141 };
  expect(restore(encode(state))).toEqual(state);
  for (const k of [s.range[0], s.value, s.range[1]]) {
    for (const i of [0, 1, 256, 4095]) {
      let p = start(s, i);
      for (let j = 0; j < s.burn + 256; j++) p = advance(s, p, k);
      expect(Math.max(...project(s, p).map(Math.abs))).toBeLessThan(4);
    }
  }
});
test.each(systems.slice(0, 4))(
  "step halving reduces short interval error in $name",
  (s) => {
    function solve(sub) {
      let p = s.seed;
      for (let i = 0; i < 8 * sub; i++)
        p = advance(s, p, s.value, s.step / sub);
      return p;
    }
    const ref = solve(8);
    const dist = (p) => Math.hypot(...p.map((x, i) => x - ref[i]));
    expect(dist(solve(2))).toBeLessThan(dist(solve(1)) / 8);
  },
);
test("map reads both old coordinates", () => {
  expect(advance(systems[4], [0, 0, 0], -1.7)).toEqual([-0.1, -1.2, 0]);
});
test("invalid URL data falls back to finite defaults", () => {
  expect(restore("#system=unknown&v=1e999&phase=-1&quality=5&zoom=0")).toEqual(
    defaults(),
  );
});
