// Positions bracket a known lens center. Bounds are deterministic, not confidence intervals.
export function infer(left, right, tolerance) {
  if (
    ![left, right, tolerance].every(Number.isFinite) ||
    tolerance < 0 ||
    left >= -tolerance ||
    right <= tolerance
  )
    throw RangeError("Unresolved pair");
  return {
    beta: left + right,
    mass: -left * right,
    low: (-left - tolerance) * (right - tolerance),
    high: (-left + tolerance) * (right + tolerance),
  };
}
