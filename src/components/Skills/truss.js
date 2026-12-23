/*
 * A bridge made of equal-sided triangles (engineers call it a Warren truss), standing on its two
 * ends. Beams are listed from left to right, four to a span: rising, floor, falling, top. There is
 * no top beam after the last span, so n spans have 4n − 1 beams. One span is 1 long.
 */
const HEIGHT = Math.sqrt(3) / 2;

export const spansFor = (beams) => Math.ceil((beams + 1) / 4);

/** Both ends of beam `k`, with y pointing down and the floor at 0. */
export function beamEnds(k) {
  const span = Math.floor(k / 4);
  return [
    [[span, 0], [span + 0.5, -HEIGHT]],
    [[span, 0], [span + 1, 0]],
    [[span + 0.5, -HEIGHT], [span + 1, 0]],
    [[span + 0.5, -HEIGHT], [span + 1.5, -HEIGHT]],
  ][k % 4];
}

/**
 * How hard each beam works with a weight of 1 at `x` spans from the left end.
 * Above 0 the beam is being stretched, below 0 it is being squeezed.
 */
export function beamForces(spans, x) {
  // The floor beam under the weight passes it on to the joints at its two ends
  const left = Math.min(Math.floor(x), spans - 1);
  const weights = Array(spans + 1).fill(0);
  weights[left] = 1 - (x - left);
  weights[left + 1] = x - left;

  const support = weights.reduce((sum, w, i) => sum + (w * (spans - i)) / spans, 0);
  const forces = [];
  let shear = support; // force passed on to the next span
  let moment = 0; // bending at the joint where the span starts
  for (let i = 0; i < spans; i++) {
    shear -= weights[i];
    forces.push(-shear / HEIGHT, (moment + shear / 2) / HEIGHT, shear / HEIGHT);
    moment += shear;
    if (i < spans - 1) forces.push(-moment / HEIGHT);
  }
  return forces;
}
