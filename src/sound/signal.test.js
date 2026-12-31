import { test, expect } from "vitest";
import {
  base,
  decode,
  encode,
  voice,
  mode,
  modeHz,
  oddSeries,
  tau,
  waves,
  interference,
  delays,
} from "./signal";
import { peak, spectrum, wav } from "./analysis";
const sr = 48000,
  n = 4096;
function frame(f, rate = sr) {
  return Float32Array.from({ length: n }, (_, i) =>
    Math.sin((tau * f * i) / rate),
  );
}
test("calibrated FFT, interpolated tone frequencies and alias reflection", () => {
  const bins = spectrum(frame((75 * sr) / n));
  expect(bins[75]).toBeCloseTo(1, 6);
  for (const rate of [44100, 48000, 96000])
    for (const hz of [110, 220, 443, 660, 2160]) {
      expect(Math.abs(peak(spectrum(frame(hz, rate)), rate) - hz)).toBeLessThan(
        0.1,
      );
    }
  expect(peak(spectrum(frame(30000)), sr)).toBeCloseTo(18000, 3);
  expect(() => spectrum([0, 1, 2])).toThrow();
});
test("220 oscillations in a second and quarter period phase shift", () => {
  const s = voice(base(1), sr),
    q = voice({ ...base(1), phase: 90 }, sr);
  let crossings = 0;
  for (let i = 0; i < sr - 1; i++)
    if (s(i / sr) <= 0 && s((i + 1) / sr) > 0) crossings++;
  expect(crossings).toBe(220);
  expect(s(1 / 880)).toBeCloseTo(q(0), 10);
  expect(s(1 / 220)).toBeCloseTo(0, 10);
});
test("odd components improve square reconstruction and preserve Gibbs overshoot", () => {
  const errors = [];
  for (let terms = 1; terms <= 8; terms++) {
    let error = 0,
      max = 0;
    const c = { ...base(3), terms };
    for (let j = 0; j < n; j++) {
      const p = (tau * (j + 0.5)) / n,
        v = (4 / Math.PI) * oddSeries(c, p);
      error += (v - Math.sign(Math.sin(p))) ** 2;
      max = Math.max(max, v);
    }
    if (terms === 8) expect(max).toBeGreaterThan(1.15);
    errors.push(Math.sqrt(error / n));
  }
  expect(errors[7]).toBeLessThan(0.17);
  expect(errors.every((e, i) => !i || e < errors[i - 1])).toBe(true);
});
test("modal boundary, degeneracy, frequency scaling and cancellation", () => {
  const c = base(2);
  expect(mode(c, 0.33, 0)).toBe(0);
  expect(mode(c, 0.2, 0.2)).toBeCloseTo(0);
  expect(modeHz(c)).toBeCloseTo(60 * Math.sqrt(17));
  expect(modeHz({ ...c, plate: 1 })).toBe(1020);
  const k = { ...base(4), phase: 180 };
  for (let j = 0; j < 100; j++)
    expect(interference(k, j / 100, delays(k, 0.5, 0.5))).toBeCloseTo(0, 10);
});
test("all oscillator modes and parameter extremes remain finite and bounded", () => {
  for (const id of [0, 1, 2, 3, 4, 5]) {
    for (const v of id === 1
      ? waves.map((_, wave) => ({ wave }))
      : id === 5
        ? [0, 1, 2, 3].map((link) => ({ link }))
        : [{}]) {
      const fn = voice(
        { ...base(id), ...v, f: 660, amp: 100, rate: 40, terms: 8, depth: 100 },
        sr,
        [0, 0.7, -0.3],
      );
      let max = 0;
      for (let i = 0; i < sr; i++) max = Math.max(max, Math.abs(fn(i / sr)));
      expect(max).toBeLessThanOrEqual(1.00000001);
    }
  }
});
test("saw harmonic truncation avoids wrapping high partials", () => {
  const v = voice({ ...base(1), wave: 3, f: 625 }, 16000);
  const a = spectrum(
    Float32Array.from({ length: 4096 }, (_, i) => v(i / 16000)),
  );
  expect(a[160]).toBeGreaterThan(0.1);
  expect(a[2016]).toBeLessThan(1e-6);
});
test("bounded replay and four second faded mono PCM", () => {
  const c = base(3);
  expect(decode(encode(c))).toEqual(c);
  for (const p of [
    { id: 9 },
    { amp: 101 },
    { f: 0 },
    { odd: [] },
    { wave: "x" },
  ])
    expect(() => decode(encode({ ...c, ...p }))).toThrow();
  const data = wav(c),
    view = new DataView(data),
    pcm = new Int16Array(data, 44);
  expect(view.getUint32(24, true)).toBe(sr);
  expect(pcm.length).toBe(sr * 4);
  expect(pcm[0]).toBe(0);
  expect(pcm.at(-1)).toBe(0);
  expect(pcm.every((x) => Math.abs(x) <= 2622)).toBe(true);
});
