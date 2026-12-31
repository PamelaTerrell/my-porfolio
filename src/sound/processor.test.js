import { test, expect, vi } from "vitest";
import { base, voice } from "./signal";
test("first sample fades, live edits crossfade, and stable worklet samples match the offline oscillator", async () => {
  let Processor;
  vi.stubGlobal(
    "AudioWorkletProcessor",
    class {
      port = {};
    },
  );
  vi.stubGlobal("registerProcessor", (name, ctor) => {
    Processor = ctor;
  });
  vi.stubGlobal("sampleRate", 48000);
  try {
    await import("./processor");
    const node = new Processor(),
      block = new Float32Array(128);
    const feed = (c) => node.port.onmessage({ data: { c } });
    const render = () => node.process([], [[block]]);
    render();
    expect(block.every((x) => x === 0)).toBe(true);
    const c = { ...base(1), phase: 90 };
    feed(c);
    render();
    expect(block[0]).toBe(0);
    expect(block.every((x) => Math.abs(x) < 0.08)).toBe(true);
    for (let i = 0; i < 15; i++) render();
    const old = voice(c, 48000),
      next = { ...c, phase: 270 },
      fresh = voice(next, 48000);
    feed(next);
    let error = 0;
    for (let i = 0; i < 12; i++) {
      render();
      for (let j = 0; j < 128; j++) {
        const k = i * 128 + j,
          t = (k + 2048) / 48000,
          w = Math.min(1, k / 1200);
        error = Math.max(
          error,
          Math.abs(block[j] - (old(t) * (1 - w) + fresh(t) * w)),
        );
      }
    }
    expect(error).toBeLessThan(1e-6);
  } finally {
    vi.unstubAllGlobals();
  }
});
