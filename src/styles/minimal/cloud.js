/*
 * A triangle made of points, 48 rows deep. Every point belongs to whoever of us stands nearest, which is how the
 * simplest kind of machine learning sorts things into groups: by the nearest centre.
 */
const ROWS = 48;
const HEIGHT = Math.sqrt(3) / 2;
/** Where we stand, in the order of `team`. The side of the triangle is 1. */
const CENTRES = [[0.5, 0], [0, HEIGHT], [1, HEIGHT]];
const FARTHEST = 1 / Math.sqrt(3); // from a corner to the middle

/** From one point to the next, as a share of the side */
export const SPACING = 1 / (ROWS - 1);

/** Where each point belongs, whose it is (0, 1 or 2), and how far from that person: 0 at their corner, 1 in the middle */
export const POINTS = Array.from({ length: ROWS }, (_, row) =>
  Array.from({ length: row + 1 }, (_, i) => {
    const x = 0.5 + (i - row / 2) * SPACING;
    const y = row * SPACING * HEIGHT;
    const distances = CENTRES.map(([cx, cy]) => Math.hypot(x - cx, y - cy));
    const nearest = Math.min(...distances);
    return { x, y, owner: distances.indexOf(nearest), far: nearest / FARTHEST };
  }),
).flat();
