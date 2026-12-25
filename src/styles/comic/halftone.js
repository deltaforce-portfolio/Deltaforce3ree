/*
 * A printing press has no light or dark ink. It prints dots: large ones where a colour should be strong, small ones
 * where it should be faint. The dots stand in rows, and every ink turns its rows by an angle of its own, so that the
 * dots of one ink don't all land on those of another.
 */

/** How much of its cell a dot covers, 0 to 1. A cell is 1 wide; from a radius of ½ on, neighbouring dots overlap. */
export function coverage(r) {
  const disc = Math.PI * r * r;
  if (r <= 0.5) return disc;
  if (r >= Math.SQRT1_2) return 1;
  // What sticks out over the four edges of the cell is not ours: there the neighbour is already printed
  return disc - 4 * (r * r * Math.acos(0.5 / r) - 0.5 * Math.sqrt(r * r - 0.25));
}

/** The other way round: the radius that covers a given share. There is no formula for it, so it is looked up. */
const STEPS = 200;
const RADII = Array.from({ length: STEPS + 1 }, (_, i) => {
  let low = 0;
  let high = Math.SQRT1_2;
  for (let n = 0; n < 24; n++) {
    const middle = (low + high) / 2;
    if (coverage(middle) < i / STEPS) low = middle;
    else high = middle;
  }
  return high;
});
export const radiusFor = (tone) => RADII[Math.round(Math.min(1, Math.max(0, tone)) * STEPS)];

/**
 * All dots of a screen that covers `width` by `height`, as [x, y, radius]. `cell` is the distance between two dots,
 * `angle` the turn of the rows in degrees, and tone(x, y) says how strong the colour should be there, 0 to 1.
 */
export function dots({ width, height, cell, angle, tone }) {
  const turn = (angle * Math.PI) / 180;
  const [cos, sin] = [Math.cos(turn) * cell, Math.sin(turn) * cell];
  const reach = Math.ceil(Math.hypot(width, height) / 2 / cell);
  const found = [];
  for (let row = -reach; row <= reach; row++) {
    for (let column = -reach; column <= reach; column++) {
      const x = width / 2 + column * cos - row * sin;
      const y = height / 2 + column * sin + row * cos;
      if (x < -cell || y < -cell || x > width + cell || y > height + cell) continue;
      const r = radiusFor(tone(x, y)) * cell;
      if (r > 0.35) found.push([x, y, r]); // anything smaller only looks like dirt
    }
  }
  return found;
}

/** Prints a screen on a canvas, in the colour that is set there. */
export function print(ctx, screen) {
  ctx.beginPath();
  for (const [x, y, r] of dots(screen)) {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, 2 * Math.PI);
  }
  ctx.fill();
}
