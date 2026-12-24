/**
 * Two circles, around a and b, that cross at p also cross at one other place: the mirror image of p in
 * the line through a and b. That is why two distances are never enough to find somebody.
 */
export function otherCrossing(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const along = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
  return { x: 2 * (a.x + along * dx) - p.x, y: 2 * (a.y + along * dy) - p.y };
}
