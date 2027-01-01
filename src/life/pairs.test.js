import { pairedRun } from "./pairedRun";
import { test, expect } from "vitest";
import { comparison, pairLink, pairs, readPair } from "./pairs";
import { replay } from "./replay";
import { snapshot, tick, edit } from "./model";
import { encode, decode, recipe } from "./config";

test("comparison links are bounded and round trip", () => {
  for (const [id, { end }] of pairs.entries()) {
    expect(readPair(pairLink(id, 999999, 2, end))).toEqual({
      id,
      seed: 999999,
      choice: 2,
      step: end,
    });
    expect(readPair(pairLink(id, 1, 1, end + 1))).toBeNull();
  }
  for (const h of [
    "#conditions=0.0.1.0",
    "#conditions=0.1.3.0",
    "#conditions=6.1.1.0",
    "#conditions=0.1.1.0x",
  ])
    expect(readPair(h)).toBeNull();
});
test.each([0, 1, 2, 3, 4, 5])(
  "study %i starts with identical states and isolates one condition",
  (id) => {
    const configs = comparison(id, 31415, 2, 0);
    const [a, b] = configs.map((c) => replay(c));
    expect(a.s).toEqual(b.s);
    expect(a.rng()).toEqual(b.rng());
    const differences = Object.keys(a.p).filter((k) => a.p[k] !== b.p[k]);
    expect(differences).toEqual(id === 5 ? [] : [pairs[id].key]);
    const [left, right] = comparison(id, 6281, 0, pairs[id].end);
    expect(left).toEqual(right);
    for (const cfg of comparison(id, 6281, 2, pairs[id].end))
      expect(decode(encode(cfg))).toEqual(cfg);
  },
);
test("Lenia clocks land at equal model times for all choices", () => {
  for (const choice of [0, 1, 2])
    for (let i = 0; i <= 40; i++)
      for (const cfg of comparison(2, 31415, choice, i))
        expect(cfg.p.dt * cfg.t).toBe(i * 10);
});
test("resource shock is applied once after the shared step 35", () => {
  const [a, b] = comparison(5, 31415, 2, 35).map((c) => replay(c));
  expect(snapshot(a)).toEqual(snapshot(b));
  edit(b, [35, "shock", 1]);
  for (let i = 35; i < 60; i++) tick(b);
  expect(b.s.agents).toHaveLength(87);
  expect(snapshot(replay(comparison(5, 31415, 2, 60)[1]))).toEqual(snapshot(b));
});
test("replay includes simultaneous and final-step edits", () => {
  const cfg = comparison(3, 31415, 2, 12)[1];
  const w = replay({ ...cfg, t: 0 });
  cfg.events = [
    [0, "k3", -15],
    [0, "drag", 40],
    [12, "k1", 0],
  ];
  edit(w, cfg.events[0]);
  edit(w, cfg.events[1]);
  for (let i = 0; i < 12; i++) tick(w);
  edit(w, cfg.events[2]);
  expect(snapshot(replay(cfg))).toEqual(snapshot(w));
});

test.each([0, 1, 2, 3, 4, 5])(
  "study %i remains synchronized when stepped, reopened or inspected",
  (id) => {
    const end = pairs[id].end,
      run = pairedRun(id, 31415, 2);
    run(1);
    run(Math.floor(end / 2));
    const result = run(end);
    expect(result.trace).toHaveLength(end + 1);
    expect(result.trace[0][0]).toBe(result.trace[0][1]);
    expect(result.trace).toEqual(pairedRun(id, 31415, 2)(end).trace);
    comparison(id, 31415, 2, end).forEach((cfg, i) => {
      expect(result.frames[i]).toEqual(snapshot(replay(cfg)));
    });
    expect(() => run(end + 1)).toThrow();
  },
);

test("legacy v1 discoveries replay while unrecognized models are rejected", () => {
  const cfg = recipe(5);
  expect(decode("#al1=" + encodeURIComponent(JSON.stringify(cfg)))).toEqual(
    cfg,
  );
  expect(
    JSON.parse(decodeURIComponent(encode(cfg).slice(5))).modelVersion,
  ).toBe(1);
  expect(() =>
    decode(
      "#al1=" + encodeURIComponent(JSON.stringify({ ...cfg, modelVersion: 2 })),
    ),
  ).toThrow();
  expect(readPair("#conditions=5.31415.2.60")).toEqual(
    readPair("#conditions-v1=5.31415.2.60"),
  );
  expect(readPair("#conditions-v2=5.31415.2.60")).toBeNull();
});

test.each([0, 1, 2, 3, 4, 5])(
  "long replay of study %i retains the exact live chart and next frame",
  (id) => {
    const cfg = recipe(id);
    const live = replay({ ...cfg, t: 0 });
    const events = id === 5 ? [[35, "shock", 1]] : [];
    for (let t = 0; t < 150; t++) {
      if (t === 35 && events.length) edit(live, events[0]);
      tick(live);
    }
    const restored = replay({ ...cfg, events, t: 150 });
    expect(snapshot(restored)).toEqual(snapshot(live));
    tick(restored);
    tick(live);
    expect(snapshot(restored)).toEqual(snapshot(live));
  },
);
