// Each invocation reads the old grid and writes one cell in the new grid.
struct Settings { feed:f32, kill:f32, du:f32, dv:f32, n:u32 }
@group(0) @binding(0) var<uniform> s: Settings;
@group(0) @binding(1) var<storage,read> old: array<vec2f>;
@group(0) @binding(2) var<storage,read_write> nextGrid: array<vec2f>;

@compute @workgroup_size(8,8)
fn evolve(@builtin(global_invocation_id) id: vec3u) {
  let n = s.n;
  let x = id.x;
  let y = id.y;
  if (x >= n || y >= n) { return; }
  let i = y*n + x;
  let center = old[i];
  // Wrap opposite edges. Each vec2 holds U and V side by side.
  let west = old[y*n + (x+n-1u)%n];
  let east = old[y*n + (x+1u)%n];
  let north = old[((y+n-1u)%n)*n + x];
  let south = old[((y+1u)%n)*n + x];
  let lap = west + east + north + south - 4.0*center;
  let u = center.x;
  let v = center.y;
  let reaction = u*v*v;
  // One model time unit per step. Feed replenishes U and dilutes V.
  let deltaU = s.du*lap.x - reaction + s.feed*(1.0-u);
  let deltaV = s.dv*lap.y + reaction - (s.feed+s.kill)*v;
  nextGrid[i] = center + vec2f(deltaU,deltaV);
}
