/*
 * A hexaflexagon: a paper hexagon folded from a strip of triangles. Pinch three of its corners
 * together and it closes to a three-winged star, then opens from the middle with a new side up.
 */
const LIGHT = [-0.3, -0.45, 0.84];

/**
 * The six triangles seen from above while pinched by `amount` (0 = flat, 1 = closed), clockwise from
 * the top one. The hexagon's sides are 1. `light` is how brightly each triangle is lit, 1 when flat.
 * `first` (0 or 1) says which three corners are pinched: closing takes one set, opening the other.
 */
export function pinch(amount, first = 0) {
  // Every other corner is lifted towards the middle. The ones between follow, because no triangle
  // can change size: cos(up)·cos(out) + 2·sin(up)·sin(out) = 1.
  const up = (amount * Math.PI) / 2;
  const out = Math.atan2(2 * Math.sin(up), Math.cos(up)) - Math.acos(1 / Math.hypot(Math.cos(up), 2 * Math.sin(up)));

  const corners = Array.from({ length: 6 }, (_, i) => {
    const around = ((i * 60 - 120) * Math.PI) / 180;
    const angle = (i + first) % 2 ? up : out;
    return [Math.cos(around) * Math.cos(angle), Math.sin(around) * Math.cos(angle), Math.sin(angle)];
  });

  return corners.map((a, i) => {
    const b = corners[(i + 1) % 6];
    // Direction the triangle faces: the cross product of its two inner edges
    const face = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const size = Math.hypot(...face);
    const light = face.reduce((sum, v, axis) => sum + (v / size) * LIGHT[axis], 0) / LIGHT[2];
    return { points: [[0, 0], [a[0], a[1]], [b[0], b[1]]], light };
  });
}
