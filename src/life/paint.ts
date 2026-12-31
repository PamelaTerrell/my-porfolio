import { matrix, transform, project, torus } from "../dimensions/geometry";
const tau = Math.PI * 2;
const colors = ["#68efe0", "#6b92ff", "#ffc488"];
type G = CanvasRenderingContext2D;
function dot(g: G, x: number, y: number, r: number) {
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fill();
}
function threads(g: G, s, p, id: number, view: number, low: boolean) {
  const { a, trail } = s;
  const rows = matrix([12, -18, 24, 10, 12, 33]);
  // In sculpture view, map positions to torus angles and velocity to the light.
  function position(data, i) {
    const x = data[i],
      y = data[i + 1],
      z = data[i + 2] - 0.5;
    if (view === 2) {
      const q = project(transform(rows, torus(tau * x, tau * y)), 1, 2.3)!;
      return [500 + 400 * q[0], 500 + 360 * (q[1] * 0.86 - q[2] * 0.45)];
    }
    if (p.dim)
      return [
        500 + 700 * ((x - 0.5) * 0.79 - z * 0.6),
        500 + 665 * ((y - 0.5) * 0.85 + (x - 0.5) * 0.3 + z * 0.4),
      ];
    return [x * 1000, y * 1000];
  }
  if (id === 1 && p.obstacle && view !== 2) {
    g.strokeStyle = "#425569";
    g.lineWidth = 1;
    g.beginPath();
    g.arc(500, 500, p.dim ? 106 : 165, 0, tau);
    g.stroke();
  }
  const lines = [...trail, a];
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < a.length; i += 6) {
    const color =
      id === 3
        ? colors[(i / 6) % 3]
        : colors[
            Math.floor((3 * (Math.atan2(a[i + 4], a[i + 3]) + Math.PI)) / tau) %
              3
          ];
    g.fillStyle = g.strokeStyle = color;
    const [x, y] = position(a, i);
    if (view !== 1 && lines.length > 1) {
      let prev;
      g.beginPath();
      for (
        let k = low ? Math.max(0, lines.length - 10) : 0;
        k < lines.length;
        k++
      ) {
        const q = position(lines[k], i);
        if (!prev || Math.abs(prev[0] - q[0]) + Math.abs(prev[1] - q[1]) > 150)
          g.moveTo(q[0], q[1]);
        else g.lineTo(q[0], q[1]);
        prev = q;
      }
      g.globalAlpha = 0.28;
      g.lineWidth = 1.25;
      g.stroke();
    }
    g.globalAlpha = 0.085;
    dot(g, x, y, 9);
    g.globalAlpha = 0.87;
    if (id === 3 || view === 2) dot(g, x, y, 2.8);
    else {
      const angle = Math.atan2(a[i + 4], a[i + 3]);
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.beginPath();
      g.moveTo(7, 0);
      g.lineTo(-5, -2);
      g.lineTo(-3, 0);
      g.lineTo(-5, 2);
      g.fill();
      g.restore();
    }
  }
}
export function paint(
  el: HTMLCanvasElement,
  frame,
  view: number,
  low: boolean,
) {
  const g = el.getContext("2d")!,
    width = low ? 720 : 1200;
  if (el.width !== width) el.width = el.height = width;
  g.setTransform(width / 1000, 0, 0, width / 1000, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
  const bg = g.createRadialGradient(500, 500, 0, 500, 500, 700);
  bg.addColorStop(0, "#0b1e2b");
  bg.addColorStop(1, "#040811");
  g.fillStyle = bg;
  g.fillRect(0, 0, 1000, 1000);
  const { id, s, p, history, bins, baseline } = frame;
  if (id === 1 || id === 3) return threads(g, s, p, id, view, low);
  if (id === 0 || id === 2) {
    const size = 1000 / s.n;
    if (id === 0) {
      for (let i = 0; i < s.a.length; i++) {
        const x = (i % s.n) * size,
          y = Math.floor(i / s.n) * size;
        if (!s.a[i] && s.n > 100) continue;
        g.fillStyle = s.a[i]
          ? s.age[i] > 6
            ? "#f7cf95"
            : "#70ecdd"
          : "#10212d";
        const gap = s.n < 128 ? 1 : 0.4;
        g.fillRect(x + gap, y + gap, size - gap * 2, size - gap * 2);
      }
    } else {
      const tile = document.createElement("canvas");
      tile.width = tile.height = s.n;
      const ctx = tile.getContext("2d")!,
        pixels = ctx.createImageData(s.n, s.n);
      for (let i = 0; i < s.a.length; i++) {
        const a = s.a[i],
          r = Math.sqrt(a);
        pixels.data.set(
          [5 + 200 * a * a, 15 + 227 * a, 23 + 205 * r, 255],
          4 * i,
        );
      }
      ctx.putImageData(pixels, 0, 0);
      g.imageSmoothingEnabled = true;
      g.drawImage(tile, 0, 0, 1000, 1000);
    }
    return;
  }
  if (id === 4) {
    const rows = history.length ? history.map((h) => h[2]) : [bins];
    const max = Math.max(...rows.flat(), ...bins, ...baseline, 1);
    // Starting at the rear, draw one measured distribution per generation.
    rows.forEach((row, j) => {
      const t = rows.length === 1 ? 1 : j / (rows.length - 1);
      g.strokeStyle = "hsl(" + (224 - 55 * t) + " 88% " + (50 + 29 * t) + "%)";
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i < 12; i++) {
        const x = 155 + 62 * i - 52 * t,
          y = 345 + t * 408 - (row[i] * 265) / max;
        g.lineTo(x, y);
        g.lineTo(x + 62, y);
      }
      g.stroke();
    });
    for (let i = 0; i < 12; i++) {
      g.fillStyle = colors[0];
      g.fillRect(103 + i * 62, 939, 24, (-128 * bins[i]) / max);
      g.fillStyle = colors[2];
      g.fillRect(130 + i * 62, 939, 24, (-128 * baseline[i]) / max);
    }
    g.fillStyle = "#f2deba";
    g.font = "22px monospace";
    g.fillText("0", 103, 975);
    g.fillText("trait", 424, 975);
    g.fillText("1", 820, 975);
    return;
  }
  const dx = 1000 / s.n;
  for (let i = 0; i < s.food.length; i++) {
    g.globalAlpha = 0.12 + 0.8 * s.food[i];
    g.fillStyle = "#196392";
    dot(
      g,
      ((i % s.n) + 0.5) * dx,
      (Math.floor(i / s.n) + 0.5) * dx,
      2 + 12 * s.food[i],
    );
  }
  g.globalCompositeOperation = "lighter";
  s.agents.forEach((a, i) => {
    const x = (a.x + 0.5) * dx + Math.cos(i * 17) * 5,
      y = (a.y + 0.5) * dx + Math.sin(i * 17) * 5;
    g.fillStyle = g.strokeStyle = colors[a.type * 2];
    g.globalAlpha = 0.16;
    dot(g, x, y, 15);
    g.globalAlpha = 0.96;
    dot(g, x, y, 2 + a.energy);
    g.lineWidth = 1;
    g.beginPath();
    g.arc(x, y, 11, 0, tau * a.trait);
    g.stroke();
  });
}
