export const wrap = (x) => x - Math.floor(x);
export const near = (x) => x - Math.round(x);
export function flock(p, rng) {
  const a = new Float32Array(p.count * 6);
  for (let i = 0; i < a.length; i += 6) {
    a[i] = rng();
    a[i + 1] = rng();
    a[i + 2] = p.dim ? rng() : 0.5;
    for (let j = 3; j < (p.dim ? 6 : 5); j++) a[i + j] = (rng() - 0.5) * 0.006;
  }
  const state = { a, b: a.slice(), trail: [] };
  initialNeighborhood(state, p);
  return state;
}
// Before any motion there is no previous update to supply these counts.
export function initialNeighborhood(s, p) {
  const visit = index(s.a, p.radius / 100, p.dim);
  let total = 0,
    crowded = 0;
  for (let i = 0; i < s.a.length; i += 6) {
    let count = 0;
    visit(i, () => count++);
    total += count;
    if (count >= 4) crowded++;
  }
  s.neighbors = total / p.count;
  s.crowded = crowded / p.count;
}
// Cell width is at least the sensing radius. Only adjacent buckets can contribute.
function buckets(a, r, dim) {
  const m = Math.floor(1 / r),
    head = new Int32Array(dim ? m ** 3 : m * m).fill(-1),
    next = new Int32Array(a.length / 6);
  for (let i = 0; i < a.length; i += 6) {
    const k =
      Math.floor(a[i] * m) +
      m * Math.floor(a[i + 1] * m) +
      (dim ? m * m * Math.floor(a[i + 2] * m) : 0);
    next[i / 6] = head[k];
    head[k] = i;
  }
  return { head, next, m };
}
export function index(a, r, dim) {
  const { head, next, m } = buckets(a, r, dim);
  return function visit(i, fn) {
    const x = Math.floor(a[i] * m),
      y = Math.floor(a[i + 1] * m),
      z = Math.floor(a[i + 2] * m);
    for (let l = dim ? -1 : 0; l <= (dim ? 1 : 0); l++)
      for (let v = -1; v <= 1; v++)
        for (let u = -1; u <= 1; u++) {
          const k =
            ((x + u + m) % m) +
            m * ((y + v + m) % m) +
            (dim ? m * m * ((z + l + m) % m) : 0);
          for (let j = head[k]; j >= 0; j = next[j / 6]) {
            if (j === i) continue;
            const dx = near(a[j] - a[i]),
              dy = near(a[j + 1] - a[i + 1]),
              dz = near(a[j + 2] - a[i + 2]);
            const d = dx * dx + dy * dy + dz * dz;
            if (d > 0 && d < r * r) fn(j, dx, dy, dz, Math.sqrt(d));
          }
        }
  };
}
export function force(distance, relation) {
  if (distance < 0.22) return distance / 0.22 - 1;
  return relation * (1 - Math.abs(2 * distance - 1.22) / 0.78);
}
// Keep the same bucket and agent order as index(). In dense planar groups
// each directed pair is visited once without allocating a callback per agent.
function particleForces(a, r, p) {
  const { head, next, m } = buckets(a, r, false);
  const relations = Array.from({ length: 9 }, (_, k) => p["k" + k] / 100);
  const strength = p.strength;
  return (i, push) => {
    const x = a[i],
      y = a[i + 1],
      col = Math.floor(x * m),
      row = Math.floor(y * m);
    const color = ((i / 6) % 3) * 3;
    let count = 0,
      fx = 0,
      fy = 0;
    for (let v = -1; v <= 1; v++) {
      const start = m * ((row + v + m) % m);
      for (let u = -1; u <= 1; u++) {
        for (
          let j = head[start + ((col + u + m) % m)];
          j >= 0;
          j = next[j / 6]
        ) {
          const dx = near(a[j] - x),
            dy = near(a[j + 1] - y),
            sq = dx * dx + dy * dy;
          if (sq === 0 || sq >= r * r) continue;
          const d = Math.sqrt(sq);
          const f =
            force(d / r, relations[color + ((j / 6) % 3)]) *
            strength *
            0.000009;
          fx += (dx * f) / d;
          fy += (dy * f) / d;
          count++;
        }
      }
    }
    push[0] = fx;
    push[1] = fy;
    return count;
  };
}
export function motion(s, p, particles) {
  const { a, b } = s,
    r = p.radius / 100,
    visit = particles ? particleForces(a, r, p) : index(a, r, p.dim);
  const cap = particles ? 0.009 : p.speed * 0.0001;
  let neighbors = 0,
    crowded = 0;
  for (let i = 0; i < a.length; i += 6) {
    let count = 0;
    const sum = [0, 0, 0],
      push = [0, 0, 0];
    if (particles) count = visit(i, push);
    else
      visit(i, (j, x, y, z, d) => {
        count++;
        const f = -Math.max(0, 1 - d / (0.36 * r)) * p.avoid * 0.000027;
        for (let k = 0; k < 3; k++) {
          const dx = k === 0 ? x : k === 1 ? y : z;
          push[k] += (dx * f) / d;
          sum[k] +=
            dx * p.gather * 0.00035 +
            (a[j + 3 + k] - a[i + 3 + k]) * p.align * 0.002;
        }
      });
    neighbors += count;
    crowded += +(count >= 4);
    const center = Math.hypot(a[i] - 0.5, a[i + 1] - 0.5, a[i + 2] - 0.5);
    const steer = p.obstacle ? Math.max(0, 0.165 - center) * 0.12 : 0;
    let speed = 0;
    for (let k = 0; k < 3; k++) {
      const wind = k === 0 ? 0.5 - a[i + 1] : k === 1 ? a[i] - 0.5 : 0;
      let accel = push[k];
      if (!particles)
        accel +=
          sum[k] / Math.max(1, count) +
          (steer * (a[i + k] - 0.5)) / (center || 1) +
          wind * p.wind * 0.000009;
      const speedK = a[i + k + 3] * (particles ? 1 - p.drag / 100 : 1) + accel;
      b[i + k + 3] = speedK;
      speed += speedK ** 2;
    }
    const scale = Math.min(1, cap / (Math.sqrt(speed) || 1));
    for (let k = 0; k < 3; k++) {
      b[i + 3 + k] *= scale;
      b[i + k] = Math.min(0.99999994, wrap(a[i + k] + b[i + 3 + k]));
    }
  }
  s.neighbors = neighbors / p.count;
  s.crowded = crowded / p.count;
  s.trail.push(a.slice());
  if (s.trail.length > 22) s.trail.shift();
  s.a = b;
  s.b = a;
}
