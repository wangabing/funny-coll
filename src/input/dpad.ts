export function dpadSector(x: number, y: number, previous?: number) {
  if (Math.hypot(x, y) < (previous === undefined ? 0.26 : 0.19)) return undefined;
  const angle = (Math.atan2(y, x) * 4 / Math.PI + 8) % 8;
  if (previous !== undefined) {
    const distance = Math.abs(angle - previous);
    // Require six extra degrees to change sectors near a boundary.
    if (Math.min(distance, 8 - distance) < 0.5 + 6 / 45) return previous;
  }
  return Math.round(angle) % 8;
}
