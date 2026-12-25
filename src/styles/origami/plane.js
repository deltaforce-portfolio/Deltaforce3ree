import { add, anticlockwise, brightness, facing, fold, pointAt, scale, smooth, spin, stack } from './paper.js';

/*
 * A dart, the paper plane everybody knows, from one sheet and four folds. The sheet is 2 wide and 2.8 long, with its nose
 * at 0,0 and x from -1 to 1. Seen from the nose, the creases of the first two folds lie 22.5°, 45° and 67.5° off the middle
 * line, so every half falls into four slices:
 *
 *   a  next to the middle line, never turned over
 *   b  turned over by the second fold
 *   c  turned over by both
 *   d  the corner, turned over by the first fold
 *
 * The wings are folded along a line that runs through all four of them, so each slice comes in two pieces.
 */
const LENGTH = 2.8;
const BODY = 0.22; // from the middle line to the wings
const DEEP = 1 + Math.SQRT2; // where the crease of the second fold meets the side of the sheet
const FROM = BODY * DEEP; // and where the crease of the wings begins
const OFF = 1 - BODY * Math.SQRT2;

/**
 * The right half of the sheet. The number after a point says which fold makes the crease from that point to the next one;
 * without a number it is an edge of the paper.
 */
const SLICES = {
  a: {
    body: [[0, 0, 2], [BODY, FROM, 4], [BODY, LENGTH], [0, LENGTH, 3]],
    wing: [[BODY, FROM, 2], [1, DEEP], [1, LENGTH], [BODY, LENGTH, 4]],
  },
  b: {
    body: [[0, 0, 1], [1, 1], [1, 2 - OFF, 4], [BODY, FROM, 2]],
    wing: [[BODY, FROM, 4], [1, 2 - OFF], [1, DEEP, 2]],
  },
  c: {
    body: [[0, 0, 2], [FROM, BODY, 4], [1, OFF], [1, 1, 1]],
    wing: [[FROM, BODY, 2], [1, DEEP - 2], [1, OFF, 4]],
  },
  d: {
    body: [[0, 0], [1, 0], [1, BODY, 4], [FROM, BODY, 2]],
    wing: [[FROM, BODY, 4], [1, BODY], [1, DEEP - 2, 2]],
  },
};

/** All sixteen pieces, those of the left half mirrored. */
export const PIECES = [1, -1].flatMap((side) =>
  Object.entries(SLICES).flatMap(([slice, parts]) =>
    Object.entries(parts).map(([part, corners]) => ({
      side,
      slice,
      wing: part === 'wing',
      shape: corners.map(([x, y]) => [x * side, y]),
      creases: corners.flatMap(([x, y, by], i) => {
        const [p, q] = corners[(i + 1) % corners.length];
        return by ? [{ by, d: `M${x * side} ${y} ${p * side} ${q}` }] : [];
      }),
    })),
  ),
);

const PAPER = 0.002; // how thick it is. Every fold turns about a line this much higher, so layers never cross
const { PI } = Math;

/** Where every piece is, with each of the four folds done as far as `folds` says (0 to 1). */
export function foldPlane([corners, sides, half, wings]) {
  return PIECES.map(({ side, slice, wing }) => {
    let at = { o: [0, 0, 0], u: [1, 0, 0], v: [0, -1, 0] };
    // A crease through a and b on the sheet, `high` above the table, and how far it turns
    const bend = (a, b, high, angle) => {
      const up = PAPER * high;
      at = fold(at, [a[0] * side, -a[1], up], [b[0] * side, -b[1], up], angle * side);
    };
    if (slice === 'c' || slice === 'd') bend([0, 0], [1, 1], 0.5, PI * corners);
    if (slice === 'b' || slice === 'c') bend([0, 0], [1, DEEP], 1.5, PI * sides);
    // Both halves come up like the covers of a book, and the wings go down on the outside
    if (wing) bend([BODY, 0], [BODY, 1], -0.5, -PI * wings);
    bend([0, 0], [0, 1], 3.5, PI * half);
    return at;
  });
}

/* ── From a blank sheet to a plane in the air ─────────────────────────────────────── */

export const STRIP = { width: 1000, height: 290 }; // the drawing. On wide screens it is as wide as the four steps below it
const SIZE = 70; // of one unit of the sheet
const LEVEL = 150; // how far below the top edge the sheet lies
const DEGREE = PI / 180;
const [X, Y, Z] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const during = (progress, from, to) => smooth((progress - from) / (to - from));
const mix = (a, b, t) => a + (b - a) * t;

/** The way it flies: a run-up, one loop that is tightest at the top, and off to the upper right. */
const FLIGHT = [[0, 0]];
for (let i = 0; i < 160; i++) {
  const heading = -0.2 + (2 * PI + 0.85) * smooth((i / 160 - 0.06) / 0.8);
  const [x, y] = FLIGHT.at(-1);
  FLIGHT.push([x + Math.cos(heading), y - Math.sin(heading)]);
}

/** Where it is on that way (`t` from 0 to 1), if it takes off at `start` and ends up at `end`. */
function flight(t, start, end) {
  const i = Math.min(FLIGHT.length - 2, Math.floor(t * (FLIGHT.length - 1)));
  const [[x, y], [p, q]] = [FLIGHT[i], FLIGHT[i + 1]];
  const part = t * (FLIGHT.length - 1) - i;
  const zoom = (end - start) / FLIGHT.at(-1)[0];
  return { x: start + mix(x, p, part) * zoom, y: LEVEL + mix(y, q, part) * zoom, heading: Math.atan2(y - q, p - x) };
}

/** The line it leaves behind, up to its tail. */
function trail(t, start, end, size) {
  const now = flight(t, start, end);
  const points = FLIGHT.map((_, i) => i / (FLIGHT.length - 1))
    .filter((at) => at < t)
    .map((at) => flight(at, start, end));
  while (points.length && Math.hypot(points.at(-1).x - now.x, points.at(-1).y - now.y) < size * 1.25) points.pop();
  return points.length > 1 ? `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}` : '';
}

const outline = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${(-y).toFixed(1)}`).join('L')}Z`;

/**
 * All there is to draw at a `progress` from 0 to 1. The four steps are at 0, 1/3, 2/3 and 1: a blank sheet, one with its
 * first two folds, a finished plane, and a plane in the air. `visible` is how much of the strip there is to see. On wide
 * screens the sheet passes above the four steps, on phones it is folded nearly on the spot.
 */
export function act(progress, visible = STRIP.width) {
  const end = visible - 62;
  const stops =
    visible > STRIP.width - 10
      ? [84, 340, 604, 925]
      : [Math.min(92, visible * 0.3), visible * 0.3, Math.max(visible * 0.34, end - 330), end]; // a longer run-up makes the loop too tall
  const done = [during(progress, 0.05, 0.18), during(progress, 0.18, 0.31), during(progress, 0.37, 0.52), during(progress, 0.5, 0.63)];
  const lifted = during(progress, 0.37, 0.62);
  const airborne = Math.max(0, (progress - 0.7) / 0.3);

  const way = flight(airborne, stops[2], stops[3]);
  const carried = mix(mix(stops[0], stops[1], during(progress, 0.03, 0.32)), stops[2], during(progress, 0.36, 0.64));
  const [x, y] = airborne ? [way.x, way.y] : [carried, LEVEL];
  const size = SIZE * mix(1, 0.56, during(airborne, 0, 0.75)); // it flies away from the visitor

  // At first it lies there with its nose up. Then it is turned on its side and held like something about to be thrown.
  const held = mix(mix(7, -6, during(progress, 0.05, 0.32)), -68, lifted) * DEGREE;
  const turn = mix(held, way.heading - PI / 2, during(progress, 0.68, 0.78));
  const basis = [X, Y, Z].map((axis) => spin(spin(spin(axis, Y, -38 * DEGREE * lifted), X, -22 * DEGREE), Z, turn));
  const turned = (p) => add(add(scale(basis[0], p[0]), basis[1], p[1]), basis[2], p[2]);

  // Neither the halves nor the wings are pressed flat: a plane that flies is a V
  const pieces = foldPlane([done[0], done[1], done[2] * 0.47, done[3] * 0.42]).map(({ o, u, v }, i) => {
    const at = {
      o: add([x, -y, 0], turned(add(o, [0, LENGTH / 2, 0])), size), // it turns about its middle
      u: scale(turned(u), size),
      v: scale(turned(v), size),
    };
    const front = facing(at);
    const points = PIECES[i].shape.map((p) => pointAt(at, p));
    return { at, points, shape: PIECES[i].shape, outline: outline(points), back: front[2] < 0, light: brightness(front) };
  });

  const high = mix(14, 70, during(airborne, 0, 0.8)); // the higher above the page, the farther away its shadow
  const shadow = pieces.map(({ points }) =>
    outline(anticlockwise(points.map(([p, q, z]) => [p + (z + high) * 0.34, q - (z + high) * 0.44]))),
  );
  return {
    pieces,
    done,
    order: stack(pieces, 2),
    shadow: shadow.join(''),
    trail: trail(airborne, stops[2], stops[3], size),
  };
}
