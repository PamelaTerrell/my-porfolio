import { advance, systems } from "../chaos/systems.mjs";
import { initialize, step } from "../nature/model.mjs";
const clamp = (x) => Math.max(0, Math.min(1, x));
// One bounded scalar is copied with a possible additive perturbation.
export function inherit(trait, chance, rng) {
  const change = rng() < chance / 100,
    offset = (rng() - 0.5) * 0.24;
  return change ? clamp(trait + offset) : trait;
}
export function fitness(x, target, pressure) {
  return (
    1 -
    (pressure / 100) * (1 - Math.exp(-0.5 * ((x - target / 100) / 0.16) ** 2))
  );
}
export function offspring(parent, p, rng) {
  const weights = [],
    child = [];
  let total = 0;
  for (const x of parent) {
    total += fitness(x, p.target, p.pressure);
    weights.push(total);
  }
  for (let i = 0; i < p.capacity; i++) {
    const pick = rng() * total;
    let j = 0;
    while (j < parent.length - 1 && weights[j] <= pick) j++;
    child.push(inherit(parent[j], p.mutation, rng));
  }
  return child;
}
const n = 32;
export function terrain(id) {
  const map = new Float64Array(n * n).fill(1);
  if (id === 1) {
    let a = initialize(n, "Islands"),
      b = a.slice();
    for (let i = 0; i < 480; i++) {
      step(a, b, n, [0.0545, 0.062, 0.16, 0.08]);
      [a, b] = [b, a];
    }
    for (let j = 0; j < map.length; j++) map[j] = 0.2 + 2.6 * a[2 * j + 1];
  }
  return map;
}
export function world(p, rng) {
  const map = terrain(p.terrain);
  const agents = Array.from({ length: p.count }, (_, i) => ({
    x: Math.floor(rng() * n),
    y: Math.floor(rng() * n),
    type: i % 2,
    energy: 2 + 3 * rng(),
    trait: rng(),
    gen: 0,
  }));
  return {
    n,
    map,
    agents,
    food: map.map((v) => Math.min(1, 0.7 * v)),
    climate: [1, 1, 1],
    births: 0,
    deaths: 0,
    added: 0,
    eaten: 0,
    removed: 0,
  };
}
export function shock(s) {
  for (let i = 0; i < s.food.length; i++) {
    s.removed += s.food[i] * 0.75;
    s.food[i] *= 0.25;
  }
}
export function ecology(s, p, rng) {
  let season = 1;
  if (p.terrain === 2) {
    s.climate = advance(systems[0], s.climate, 28);
    season = 1 + 0.65 * Math.tanh(s.climate[0] / 10);
  }
  for (let i = 0; i < s.food.length; i++) {
    const add = Math.min(1 - s.food[i], p.supply * 0.00058 * s.map[i] * season);
    s.food[i] += add;
    s.added += add;
  }
  // Shuffle before competition so the same lineage does not always eat first.
  const old = s.agents;
  for (let i = old.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [old[i], old[j]] = [old[j], old[i]];
  }
  const keep = [];
  s.births = 0;
  s.deaths = 0;
  for (const a of old) {
    let best = -1,
      dest = 0;
    const reach = a.type === 0 ? 1 : 2;
    for (let j = 0; j < 5; j++) {
      const x = (a.x + n + Math.floor(rng() * (2 * reach + 1)) - reach) % n;
      const y = (a.y + n + Math.floor(rng() * (2 * reach + 1)) - reach) % n;
      const index = y * n + x,
        score = s.food[index] + rng() * 0.18;
      if (score > best) {
        best = score;
        dest = index;
      }
    }
    a.x = dest % n;
    a.y = Math.floor(dest / n);
    const eat = Math.min(0.42, s.food[dest]);
    s.food[dest] -= eat;
    s.eaten += eat;
    const cost = 0.07 + p.cost * 0.002 + a.type * 0.016;
    a.energy += eat * (1 - Math.abs(a.trait - p.target / 100) * 0.66) - cost;
    if (a.energy <= 0) {
      s.deaths++;
      continue;
    }
    keep.push(a);
    if (a.energy >= 6 && old.length + s.births < 900) {
      a.energy /= 2;
      keep.push({
        ...a,
        trait: inherit(a.trait, p.mutation, rng),
        gen: a.gen + 1,
      });
      s.births++;
    }
  }
  s.agents = keep;
}
