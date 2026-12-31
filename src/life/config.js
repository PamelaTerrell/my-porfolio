export const names = [
  "Cellular Genesis",
  "Boids",
  "Lenia study",
  "Particle Life",
  "Evolution",
  "Genesis",
];
export const titles = [
  "The Architecture of Life",
  "Collective",
  "The Unwritten Organism",
  "Symbiosis",
  "Becoming",
  "Genesis",
];
export const patterns = [
  "Block",
  "Blinker",
  "Glider",
  "Gosper gun",
  "Random",
  "Empty",
];
export const rules = [
  "Life · B3/S23",
  "HighLife · B36/S23",
  "Seeds · B2/S",
  "Life without death · B3/S0–8",
];
export const matrix = [38, 75, -58, -62, 45, 73, 75, -65, 40];
// label, default, minimum, maximum, choices, restart
export const settings = [
  {
    pattern: ["Start", 3, 0, 5, patterns, true],
    size: ["Grid side", 64, 48, 256, null, true],
    wrap: ["Boundary", 1, 0, 1, ["Dead exterior", "Wrap"]],
    rule: ["Rule", 0, 0, 3, rules],
    fill: ["Random fill %", 28, 1, 90, null, true],
  },
  {
    count: ["Agents", 720, 40, 2400, null, true],
    dim: ["Space", 0, 0, 1, ["2D", "3D"], true],
    radius: ["Perception %", 7, 3, 16],
    avoid: ["Separation", 60, 0, 100],
    align: ["Alignment", 48, 0, 100],
    gather: ["Cohesion", 42, 0, 100],
    speed: ["Speed limit", 65, 10, 100],
    obstacle: ["Avoid center", 1, 0, 1, ["Off", "On"]],
    wind: ["Circulation", 22, -60, 60],
  },
  {
    start: ["Start", 0, 0, 3, ["Islands", "Ring", "Uniform", "Empty"], true],
    mu: ["Growth center × 1000", 150, 80, 420],
    width: ["Growth width × 1000", 24, 8, 90],
    radius: ["Kernel radius", 6, 3, 10],
    dt: ["Time step × 100", 10, 1, 20],
    loss: ["Environmental loss %", 0, 0, 50],
  },
  {
    count: ["Particles", 960, 60, 2400, null, true],
    radius: ["Reach %", 10, 3, 18],
    drag: ["Velocity loss %", 12, 2, 80],
    strength: ["Force scale", 46, 0, 100],
    ...Object.fromEntries(
      matrix.map((x, i) => ["k" + i, ["Interaction " + i, x, -100, 100]]),
    ),
  },
  {
    target: ["Target trait %", 76, 0, 100],
    pressure: ["Selection %", 80, 0, 100],
    mutation: ["Mutation chance %", 10, 0, 100],
    capacity: ["Resource slots", 200, 20, 400],
  },
  {
    count: ["Initial agents", 164, 10, 500, null, true],
    supply: ["Replenishment", 42, 0, 100],
    cost: ["Energy cost", 40, 10, 100],
    mutation: ["Mutation chance %", 12, 0, 100],
    terrain: [
      "Resource field",
      1,
      0,
      2,
      ["Even", "Gray–Scott", "Lorenz seasons"],
      true,
    ],
    target: ["Target trait %", 63, 0, 100],
  },
];
export const maxTicks = [5000, 1600, 600, 1600, 1000, 3000];
export const defaults = (id) =>
  Object.fromEntries(Object.entries(settings[id]).map(([k, v]) => [k, v[1]]));
export function recipe(id = 1) {
  return {
    id,
    seed: 31415,
    p: defaults(id),
    t: 0,
    events: [],
    view: 0,
    rate: 15,
  };
}
// Version 1 includes the PRNG, update order, presets and edit semantics.
// Change this number for incompatible changes. Never reinterpret old recipes.
export const modelVersion = 1;
export const encode = (r) =>
  "#al1=" + encodeURIComponent(JSON.stringify({ ...r, modelVersion }));
const valid = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
export function decode(hash) {
  if (hash.length > 9000 || !hash.startsWith("#al1="))
    throw Error("Malformed link");
  const {
    id,
    seed,
    p,
    t,
    events,
    view,
    rate,
    modelVersion: version = 1,
  } = JSON.parse(decodeURIComponent(hash.slice(5)));
  if (
    version !== modelVersion ||
    !valid(id, 0, 5) ||
    !valid(seed, 1, 999999) ||
    !valid(t, 0, maxTicks[id]) ||
    !valid(rate, 1, 40) ||
    !valid(view, 0, 2) ||
    !Array.isArray(events) ||
    events.length > 96
  )
    throw Error("Invalid run");
  const clean = defaults(id);
  for (const [key, [, , a, b]] of Object.entries(settings[id])) {
    if (!valid(p[key], a, b)) throw Error("Invalid setting");
    clean[key] = p[key];
  }
  let last = 0;
  for (const e of events) {
    if (
      !Array.isArray(e) ||
      e.length !== 3 ||
      !valid(e[0], last, t) ||
      typeof e[1] !== "string"
    )
      throw Error("Invalid edit");
    const [, k, x] = e;
    if (k === "cell" && (id === 0 || id === 2)) {
      if (!valid(x, 0, (id === 0 ? p.size : 80) ** 2 - 1))
        throw Error("Outside grid");
    } else if (k === "shock" && id === 5) {
      if (x !== 1) throw Error("Invalid disturbance");
    } else if (
      !Object.hasOwn(settings[id], k) ||
      settings[id][k][5] ||
      !valid(x, settings[id][k][2], settings[id][k][3])
    )
      throw Error("Unknown change");
    last = e[0];
  }
  return { id, seed, p: clean, t, events, view, rate };
}
