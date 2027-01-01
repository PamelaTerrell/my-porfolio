// Static point lens. Coordinates in units of the reference Einstein angle.
// Integrate the area of both image branches of a uniform source disk.
export function diskFlux(beta, rho, mass = 1, n = 512) {
  if (
    !Number.isFinite(beta) ||
    !Number.isFinite(rho) ||
    rho <= 0 ||
    !Number.isFinite(mass) ||
    mass <= 0 ||
    !Number.isInteger(n) ||
    n < 1
  )
    throw RangeError("Invalid disk");
  const u = Math.abs(beta);
  const boundary = u >= rho ? Math.asin(rho / u) : Math.PI;
  const primitive = (r) => (r * Math.hypot(r, 2 * Math.sqrt(mass))) / 2;
  let area = 0;
  for (let i = 0; i < n; i++) {
    // Cluster midpoint nodes near the tangent to the disk.
    const v = ((i + 0.5) * Math.PI) / (2 * n);
    const angle = boundary * Math.sin(v);
    const b = u * Math.cos(angle);
    const d = Math.sqrt(Math.max(0, rho * rho - (u * Math.sin(angle)) ** 2));
    area +=
      (primitive(b + d) - primitive(Math.max(0, b - d))) *
      boundary *
      Math.cos(v);
  }
  return area / (n * rho * rho);
}
export function pointFlux(beta, mass = 1) {
  const u = Math.abs(beta);
  return u === 0
    ? null
    : (u * u + 2 * mass) / (u * Math.hypot(u, 2 * Math.sqrt(mass)));
}
export function measure({ beta, rho, mass, lambda }) {
  if (!Number.isFinite(lambda) || lambda <= 0)
    throw RangeError("Invalid sheet scale");
  const fine = diskFlux(beta, rho, mass);
  const coarse = diskFlux(beta, rho, mass, 256);
  const delta = Math.hypot(beta, 2 * Math.sqrt(mass));
  const point = pointFlux(beta, mass);
  return {
    beta,
    rho,
    mass,
    lambda,
    centralMass: mass * lambda,
    sheet: 1 - lambda,
    actualOffset: beta * lambda,
    actualRadius: rho * lambda,
    images: beta === 0 ? null : [(beta - delta) / 2, (beta + delta) / 2],
    ring: beta === 0 ? Math.sqrt(mass) : null,
    pointGain: point === null ? null : point / (lambda * lambda),
    diskGain: fine / (lambda * lambda),
    relativeChange: Math.abs(coarse / fine - 1),
  };
}
