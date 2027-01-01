// Signed angles in units of the Einstein radius. The lens is fixed at x = 0.
export function images(beta) {
  const delta = Math.hypot(beta, 2);
  return [(beta - delta) / 2, (beta + delta) / 2];
}
export function source(x, y, lens) {
  const r2 = x*x + y*y;
  if (lens && !r2) return null;
  const f = lens ? 1 - 1 / r2 : 1;
  return [x*f, y*f];
}
