import { voice, tau } from "./signal";
// Radix-2 FFT. A periodic Hann taper reduces leakage at the frame edges.
export function spectrum(samples) {
  const n = samples.length,
    re = new Float64Array(n),
    im = new Float64Array(n);
  if (n < 2 || n & (n - 1)) throw Error("FFT requires a power of two");
  for (let i = 0, j = 0; i < n; i++) {
    re[j] = samples[i] * (0.5 - 0.5 * Math.cos((tau * i) / n));
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
  }
  for (let span = 2; span <= n; span *= 2) {
    for (let j = 0; j < span / 2; j++) {
      const a = (-tau * j) / span,
        cos = Math.cos(a),
        sin = Math.sin(a);
      for (let i = j; i < n; i += span) {
        const k = i + span / 2,
          x = cos * re[k] - sin * im[k],
          y = sin * re[k] + cos * im[k];
        re[k] = re[i] - x;
        im[k] = im[i] - y;
        re[i] += x;
        im[i] += y;
      }
    }
  }
  // One-sided amplitude, correcting the window's mean gain of 1/2.
  const bins = new Float32Array(n / 2 + 1);
  for (let i = 0; i <= n / 2; i++)
    bins[i] = (Math.hypot(re[i], im[i]) * (i && i < n / 2 ? 4 : 2)) / n;
  return bins;
}
export function peak(bins, sr) {
  let i = 1;
  for (let k = 2; k < bins.length; k++) if (bins[k] > bins[i]) i = k;
  if (bins[i] < 1e-5) return 0;
  const a = bins[i - 1],
    b = bins[i],
    c = bins[i + 1] || 0;
  return ((i + (2 * (c - a)) / (a + 2 * b + c)) * sr) / (2 * (bins.length - 1));
}
export function wav(c, control) {
  const sr = 48000,
    n = 4 * sr,
    sample = voice(c, sr, control);
  const data = new DataView(new ArrayBuffer(44 + 2 * n));
  const str = (i, s) =>
    [...s].forEach((ch, j) => data.setUint8(i + j, ch.charCodeAt(0)));
  const word = (i, x) => data.setUint16(i, x, true),
    long = (i, x) => data.setUint32(i, x, true);
  str(0, "RIFF");
  long(4, 36 + 2 * n);
  str(8, "WAVEfmt ");
  long(16, 16);
  word(20, 1);
  word(22, 1);
  long(24, sr);
  long(28, 2 * sr);
  word(32, 2);
  word(34, 16);
  str(36, "data");
  long(40, 2 * n);
  for (let i = 0; i < n; i++) {
    const fade = Math.min(1, i / 1440, (n - 1 - i) / 1440);
    data.setInt16(
      44 + 2 * i,
      Math.round(32767 * 0.08 * fade * sample(i / sr)),
      true,
    );
  }
  return data.buffer;
}
