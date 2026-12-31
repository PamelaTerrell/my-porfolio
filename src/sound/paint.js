import { systems, advance } from "../chaos/systems.mjs";
import { initialize, step } from "../nature/model.mjs";
import { matrix, transform, torus } from "../dimensions/geometry";
import { section } from "../sculpture/Emergence";
import {
  mode,
  delays,
  interference,
  ratio,
  tau,
  oddSeries,
  voice,
} from "./signal";
import { spectrum, peak } from "./analysis";

export function trajectory(link, turn) {
  const a = new Float32Array(1024);
  if (link === 0) {
    const model = systems[0];
    let p = model.seed;
    for (let i = -500; i < a.length; i++) {
      p = advance(model, p, model.value);
      if (i >= 0) a[i] = (p[0] / 26) * Math.sin((Math.PI * i) / a.length) ** 2;
    }
  }
  if (link === 2) {
    const rows = matrix([0, 0, 0, 0, turn, 0]);
    for (let i = 0; i < a.length; i++) {
      const u = (tau * i) / a.length;
      a[i] = transform(rows, torus(u, 3 * u))[3];
    }
  }
  return a;
}
function begin(canvas) {
  const g = canvas.getContext("2d"),
    s = canvas.width / 1000;
  g.setTransform(s, 0, 0, s, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
  const bg = g.createRadialGradient(500, 450, 0, 500, 500, 630);
  bg.addColorStop(0, "#0c2032");
  bg.addColorStop(1, "#050910");
  g.fillStyle = bg;
  g.fillRect(0, 0, 1000, 1000);
  const ink = g.createLinearGradient(170, 880, 810, 130);
  ["#2151cc", "#1a97ed", "#27e1bd", "#dcfff6"].forEach((v, i) =>
    ink.addColorStop(i / 3, v),
  );
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.globalCompositeOperation = "lighter";
  return g;
}
// The central filament uses the two audio oscillators. The family varies phase.
function weave(g, c, time, quick) {
  const n = quick ? 64 : 132,
    steps = quick ? 360 : 840;
  const tilt = (c.turn * tau) / 360,
    phi = (tau * c.phase) / 360;
  const extent = c.irr ? 4 : 1,
    scale = 315 * (0.55 + (0.45 * c.amp) / 100);
  for (let j = -n / 2; j <= n / 2; j++) {
    if (!c.threads && j !== 0) continue;
    const r = j / n,
      shift = r * 1.45 + time;
    g.globalAlpha =
      j === 0 ? 0.95 : 0.1 + 0.26 * Math.pow(Math.cos(r * Math.PI), 4);
    g.lineWidth = j === 0 ? 4 : 1.15;
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = (extent * tau * i) / steps;
      const x = Math.sin(c.a * t),
        y = Math.sin(ratio(c) * t + phi + shift);
      const z = c.space ? 0.53 * Math.cos((c.a + ratio(c)) * t + shift) : 0;
      const k = scale * (1 + 0.22 * r);
      const X = c.space ? x * Math.cos(tilt) + z * Math.sin(tilt) : x;
      const Y = c.space
        ? 0.88 * y - 0.32 * (z * Math.cos(tilt) - x * Math.sin(tilt))
        : y;
      g.lineTo(500 + k * X, 500 - k * Y);
    }
    g.stroke();
  }
}
function sand(g, c) {
  let seed = 947;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  // Gradient descent on squared mode amplitude. A visual analogy for grains.
  const energy = (x, y) => mode(c, x, y) ** 2;
  g.globalAlpha = 0.68;
  for (let i = 0; i < 23000; i++) {
    let x = random(),
      y = random();
    for (let j = 0; j < c.grain; j++) {
      const dx = energy(x + 0.002, y) - energy(x - 0.002, y),
        dy = energy(x, y + 0.002) - energy(x, y - 0.002);
      const s = 0.008 / (0.014 + Math.hypot(dx, dy));
      x -= dx * s;
      y -= dy * s;
    }
    g.fillRect(
      65 + x * 870 + random() * 3,
      65 + y * 870 + random() * 3,
      2.1,
      2.1,
    );
  }
}
function tile(g, field, n) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = n;
  const ctx = tile.getContext("2d"),
    pixels = ctx.createImageData(n, n);
  for (let i = 0; i < field.length; i++) {
    const v = field[i],
      a = Math.abs(v);
    pixels.data.set(
      [8 + 115 * a * a, 20 + (v > 0 ? 210 : 86) * a, 35 + 194 * a, 255],
      4 * i,
    );
  }
  ctx.putImageData(pixels, 0, 0);
  g.drawImage(tile, 48, 48, 904, 904);
}
function waveField(g, c, time, quick) {
  const n = quick ? 160 : 400,
    data = new Float32Array(n * n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++)
      data[j * n + i] = interference(c, time / 220, delays(c, i / n, j / n));
  tile(g, data, n);
  g.fillStyle = "#ffddae";
  for (const [x, y] of c.plane
    ? []
    : [
        [c.x, c.y],
        [c.X, c.Y],
      ]) {
    g.beginPath();
    g.arc(48 + x * 9.04, 48 + y * 9.04, 8, 0, tau);
    g.fill();
  }
  g.strokeStyle = "#fff";
  g.lineWidth = 2;
  g.strokeRect(492, 492, 16, 16);
}
function cross(g, c, control) {
  if (c.link === 1) {
    const n = 96;
    let a = initialize(n, "Islands"),
      b = a.slice();
    const r = [0.025 + c.f * 0.00005, 0.061, 0.16, 0.08];
    for (let j = 0; j < 850; j++) {
      step(a, b, n, r);
      [a, b] = [b, a];
    }
    tile(
      g,
      a.filter((_, i) => i % 2).map((v) => 3 * v),
      n,
    );
  } else if (c.link === 3) {
    g.scale(1.36, 1.36);
    g.translate(35, 0);
    for (let i = 0; i < 192; i++) {
      g.globalAlpha =
        0.08 +
        (0.46 *
          (0.5 +
            0.5 * Math.sin((c.a * tau * i) / 192 + (c.phase * tau) / 360)) *
          c.depth) /
          100;
      g.stroke(new Path2D(section(i)));
    }
  } else {
    for (let j = 0; j < 90; j++) {
      g.globalAlpha = 0.24;
      g.beginPath();
      for (let k = 0; k < 1024; k++) {
        const t = (tau * k) / 1024,
          r = 255 + j * 1.43 + control[k] * c.depth * 1.3;
        g.lineTo(
          500 + r * Math.cos(t + j * 0.002),
          500 + r * Math.sin(t + j * 0.002),
        );
      }
      g.stroke();
    }
  }
}
export function paint(el, c, control, time = 0, quick = false) {
  const g = begin(el);
  if (c.id === 0) return weave(g, c, time, quick);
  if (c.id === 2) return sand(g, c);
  if (c.id === 4) return waveField(g, c, time, quick);
  if (c.id === 5) return cross(g, c, control);
  const sample = voice(c, 48000, control);
  for (let j = 0; j < 100; j++) {
    g.beginPath();
    g.globalAlpha = 0.26;
    g.lineWidth = 1.7;
    for (let i = 0; i <= 840; i++) {
      const t = i / 840,
        p = 2 * tau * t + (c.phase * tau) / 360;
      const v =
        c.id === 3
          ? (oddSeries(c, p) * c.amp) / 100
          : sample((2 * t + j * 0.005) / c.f);
      g.lineTo(
        54 + i * 1.02 + j * 0.37,
        325 +
          j * 3.4 -
          (v * 220) /
            (c.id === 3
              ? Math.max(
                  1,
                  c.odd
                    .slice(0, c.terms)
                    .reduce((s, x, k) => s + x / (100 * (2 * k + 1)), 0) / 1.5,
                )
              : 1),
      );
    }
    g.stroke();
  }
}
export function scope(el, c, control, analyser, history) {
  const ctx = el.getContext("2d"),
    n = 4096,
    sr = analyser?.context.sampleRate || 48000;
  const block = new Float32Array(n);
  const w = el.width,
    row = history.getContext("2d");
  const end = Math.min(n / 2, Math.floor((10000 * n) / sr));
  // A compressed high end keeps neighboring low partials legible.
  const pos = (hz) => (Math.log1p(hz / 120) / Math.log1p(10000 / 120)) * w;
  const xs = Array.from({ length: end + 1 }, (_, i) =>
    Math.round(pos((i * sr) / n)),
  );
  const sample = analyser ? null : voice(c, sr, control);
  let bins;
  // Preview a short generated history ending at the block shown above it.
  for (let j = 0; j <= (analyser ? 0 : 16); j++) {
    if (analyser) analyser.getFloatTimeDomainData(block);
    else for (let i = 0; i < n; i++) block[i] = sample((i + 256 * j) / sr);
    bins = spectrum(block);
    const h = analyser ? 4 : 6;
    row.drawImage(history, 0, -h);
    row.fillStyle = "#070f18";
    row.fillRect(0, 100 - h, w, h);
    for (let i = 0; i < end; i++) {
      const a = Math.max(0, 1 + Math.log10(Math.max(1e-6, bins[i])) / 3);
      if (a === 0) continue;
      row.fillStyle =
        "rgb(" +
        Math.round(110 * a * a) +
        "," +
        Math.round(245 * a) +
        "," +
        Math.round(225 * Math.sqrt(a)) +
        ")";
      row.fillRect(xs[i], 100 - h, Math.max(1, xs[i + 1] - xs[i]), h);
    }
  }
  ctx.fillStyle = "#070f18";
  ctx.fillRect(0, 0, w, 320);
  ctx.strokeStyle = "#24404b";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const x of [100, 220, 440, 1000, 3000, 8000]) {
    ctx.moveTo(pos(x), 100);
    ctx.lineTo(pos(x), 190);
  }
  for (const y of [48, 100, 190]) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  ctx.strokeStyle = "#91f4de";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < Math.min(n, sr * 0.015); i++)
    ctx.lineTo((w * i) / (sr * 0.015), 48 - 46 * block[i]);
  ctx.stroke();
  ctx.fillStyle = "#74b8fd";
  for (let i = 0; i < end; i++) {
    const h = Math.max(0, 88 + 28 * Math.log10(Math.max(1e-6, bins[i])));
    ctx.fillRect(xs[i], 190 - h, Math.max(1, xs[i + 1] - xs[i]), h);
  }
  ctx.font = "21px monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "#b9d8df";
  for (const hz of [100, 220, 440, 1000, 3000, 8000])
    ctx.fillText(hz < 1000 ? hz : hz / 1000 + "k", pos(hz), 212);
  ctx.drawImage(history, 0, 220);
  return peak(bins, sr);
}
