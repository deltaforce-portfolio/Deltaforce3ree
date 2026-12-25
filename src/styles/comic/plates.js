/*
 * What is on the cover: the triangle with the triangular hole, the same as in the common style (Hero/Lamps.jsx). Its
 * side is 1 and its middle is at 0,0. It stands a little crooked, and that is part of the drawing: a canvas that is
 * turned afterwards has blurred dots.
 */
export const TILT = 8; // degrees
const RADIUS = 1 / Math.sqrt(3); // from the middle to a corner
const HOLE = 0.4458; // the hole, compared with the whole

/** Where each of us has a corner, clockwise from the right: Praveen on top, Hemanth on the left, Navaneeth on the right. */
const CORNERS = [-90, 150, 30].map((degrees) => {
  const angle = ((degrees + TILT) * Math.PI) / 180;
  return [Math.cos(angle), Math.sin(angle)];
});
const ring = (size) => [0, 2, 1].map((i) => CORNERS[i].map((v) => v * RADIUS * size));

export const OUTSIDE = ring(1);
export const INSIDE = ring(HOLE);

/**
 * How strong the ink of person `i` is at a point: 1 in their own corner, 0 on the side across from it, and evenly
 * less in between. Everywhere in the triangle the three add up to 1.
 */
export const share = (i, x, y) => 1 / 3 + (2 / 3) * ((x * CORNERS[i][0] + y * CORNERS[i][1]) / RADIUS);

/** The band between both triangles, as a path for `fill('evenodd')`. */
export const outline = (size) =>
  [OUTSIDE, INSIDE].map((points) => `M${points.map((p) => p.map((v) => +(v * size).toFixed(2))).join('L')}Z`).join('');

/**
 * The same band as a thick block, seen from the upper left: every edge leaves a strip behind on its way to `deep`.
 * All strips run the same way round, otherwise two of them would cancel each other where they cross.
 */
export function block(size, [dx, dy]) {
  const strips = [OUTSIDE, INSIDE].flatMap((points) =>
    points.map((a, i) => {
      const b = points[(i + 1) % 3];
      const strip = [a, b, [b[0] + dx, b[1] + dy], [a[0] + dx, a[1] + dy]];
      const clockwise = (b[0] - a[0]) * dy - (b[1] - a[1]) * dx > 0;
      return clockwise ? strip : strip.reverse();
    }),
  );
  return strips.map((points) => `M${points.map((p) => p.map((v) => +(v * size).toFixed(2))).join('L')}Z`).join('');
}
