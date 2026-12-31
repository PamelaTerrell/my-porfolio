// Standard pattern coordinates. The Gosper gun is 36 cells wide.
const gun = [
  [0, 4],
  [0, 5],
  [1, 4],
  [1, 5],
  [10, 4],
  [10, 5],
  [10, 6],
  [11, 3],
  [11, 7],
  [12, 2],
  [12, 8],
  [13, 2],
  [13, 8],
  [14, 5],
  [15, 3],
  [15, 7],
  [16, 4],
  [16, 5],
  [16, 6],
  [17, 5],
  [20, 2],
  [20, 3],
  [20, 4],
  [21, 2],
  [21, 3],
  [21, 4],
  [22, 1],
  [22, 5],
  [24, 0],
  [24, 1],
  [24, 5],
  [24, 6],
  [34, 2],
  [34, 3],
  [35, 2],
  [35, 3],
];
const patterns = [
  [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
  ],
  [
    [1, 0],
    [2, 1],
    [0, 2],
    [1, 2],
    [2, 2],
  ],
  gun,
];
export function grid(p, rng) {
  const n = p.size || 80;
  const a = p.size ? new Uint8Array(n * n) : new Float32Array(n * n);
  if (p.size) {
    if (p.pattern === 4)
      for (let i = 0; i < a.length; i++) a[i] = +(rng() < p.fill / 100);
    const x = Math.floor(n / 2) - (p.pattern === 3 ? 18 : 1),
      y = Math.floor(n / 2) - (p.pattern === 3 ? 12 : 1);
    for (const [u, v] of patterns[p.pattern] || []) a[(y + v) * n + x + u] = 1;
  } else {
    if (p.start === 2) a.fill(p.mu / 1000);
    if (p.start === 1)
      for (let i = 0; i < a.length; i++)
        if (
          Math.abs(Math.hypot((i % n) - 40, Math.floor(i / n) - 40) - 18) < 1.3
        )
          a[i] = 0.45;
    if (p.start === 0)
      for (let k = 0; k < 18; k++) {
        const x = Math.floor(rng() * n),
          y = Math.floor(rng() * n);
        for (let u = -4; u <= 4; u++)
          for (let v = -4; v <= 4; v++)
            if (u * u + v * v <= 16)
              a[((y + v + n) % n) * n + ((x + u + n) % n)] = 0.2 + 0.6 * rng();
      }
  }
  return { n, a, b: a.slice(), age: new Uint16Array(n * n) };
}
export function next(alive, count, rule) {
  if (rule === 2) return +(!alive && count === 2);
  if (rule === 3) return +(alive || count === 3);
  return +(
    count === 3 ||
    (alive && count === 2) ||
    (!alive && rule === 1 && count === 6)
  );
}
export function life(s, p) {
  const { a, b, n, age } = s;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      let count = 0;
      for (let v = -1; v <= 1; v++)
        for (let u = -1; u <= 1; u++) {
          if (!u && !v) continue;
          const xx = x + u,
            yy = y + v;
          if (!p.wrap && (xx < 0 || xx >= n || yy < 0 || yy >= n)) continue;
          count += a[((yy + n) % n) * n + ((xx + n) % n)];
        }
      const i = y * n + x;
      b[i] = next(a[i], count, p.rule);
      age[i] = b[i] ? age[i] + 1 : 0;
    }
  s.a = b;
  s.b = a;
}
// An annular kernel with a Gaussian cross section, normalized to unit sum.
export function kernel(r) {
  const taps = [];
  let total = 0;
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y) / r;
      if (d > 1) continue;
      const w = Math.exp(-0.5 * ((d - 0.5) / 0.15) ** 2);
      taps.push([x, y, w]);
      total += w;
    }
  return taps.map(([x, y, w]) => [x, y, w / total]);
}
export function smooth(s, p) {
  const { a, b, n } = s;
  if (s.r !== p.radius) {
    s.taps = kernel(p.radius);
    s.r = p.radius;
  }
  b.fill(0);
  for (const [dx, dy, w] of s.taps) {
    for (let y = 0; y < n; y++) {
      const row = ((y + dy + n) % n) * n;
      let x0 = (dx + n) % n;
      for (let i = y * n; i < (y + 1) * n; i++) {
        b[i] += w * a[row + x0];
        if (++x0 === n) x0 = 0;
      }
    }
  }
  for (let i = 0; i < b.length; i++) {
    const delta = (b[i] * 1000 - p.mu) / p.width;
    const growth = 2 * Math.exp(-0.5 * delta * delta) - 1;
    b[i] = Math.min(
      1,
      Math.max(0, a[i] + 0.01 * p.dt * (growth - p.loss * 0.01)),
    );
  }
  s.a = b;
  s.b = a;
}
