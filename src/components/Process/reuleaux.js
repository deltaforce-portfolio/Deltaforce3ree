/*
 * A Reuleaux triangle: three arcs, each centred on the opposite corner. It is equally wide in every
 * direction, so a board on top of a few of them stays level while they roll. Its width here is 1.
 */
const TO_CORNER = 1 / Math.sqrt(3); // from the centre
const SIXTH = Math.PI / 3; // one sixth of a turn

/**
 * Where the centre is after rolling clockwise through `angle` (radians), starting corner-up at 0:
 * `x` along the ground and `y` above it. The board on top has then moved by exactly `angle`.
 */
export function roll(angle) {
  // Every third of a turn it is corner-up again, having covered the length of one arc
  const thirds = Math.round(angle / (2 * SIXTH));
  const rest = angle - thirds * 2 * SIXTH;
  const x = thirds * SIXTH;

  if (Math.abs(rest) <= SIXTH / 2) {
    // Rolling on an arc
    return { x: x + rest - TO_CORNER * Math.sin(rest), y: 1 - TO_CORNER * Math.cos(rest) };
  }
  // Tipping over a corner, which stays where it is
  const way = Math.sign(rest);
  const tip = rest - way * SIXTH;
  return { x: x + (way * SIXTH) / 2 + TO_CORNER * Math.sin(tip), y: TO_CORNER * Math.cos(tip) };
}

/** SVG outline for a width of 100, centred on 0,0, corner up. */
export const OUTLINE = 'M0-57.74A100 100 0 0 1 50 28.87 100 100 0 0 1-50 28.87 100 100 0 0 1 0-57.74Z';
