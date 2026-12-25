import { add, anticlockwise, brightness, cross, dot, facing, fold, pointAt, scale, smooth, spin, stack, unit } from './paper.js';

/*
 * Toshie's jewel, a model by Toshie Takahama: three folded sheets that lock into each other without glue. From above it
 * is a triangle in three parts, one for each of us. From the side it is two flat pyramids, one on top of the other. All
 * six faces are half squares with the right angle at a tip.
 *
 * Every sheet is a strip of four half squares. The two in the middle are faces, one above and one below; the ones at the
 * ends are tabs. A tab is as large as a face and slips under the face of a neighbour: the upper one holds the sheet
 * before, the lower one the sheet after. That is why it takes three.
 */
export const SIDE = 1000; // of the triangle, in the drawing's units
export const SHORT = SIDE / Math.SQRT2; // the short sides of a half square
const LEAN = Math.atan(Math.SQRT1_2); // of a face, inwards from upright: 35.26°, which leaves 109.47° between two

/** The strip before it is folded. The creases run along x = 0, from 1,0 to 0,1, and along x = 1. */
export const PARTS = [
  { name: 'tab', shape: [[0, 0], [0, 1], [-1, 0]] },
  { name: 'upper', shape: [[0, 0], [1, 0], [0, 1]] },
  { name: 'lower', shape: [[1, 1], [0, 1], [1, 0]] },
  { name: 'tab', shape: [[1, 1], [1, 0], [2, 1]] },
].map(({ name, shape }) => ({ name, shape: shape.map(([x, y]) => [x * SHORT, y * SHORT]) }));

/** Where the sheets are in the closed jewel, seen from above with one corner up: left, bottom and right. */
const PLACES = [150, 270, 30].map((degrees) => {
  const out = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180), 0];
  return { at: scale(out, SIDE / Math.sqrt(12)), along: cross([0, 0, 1], out), up: [0, 0, 1], out };
});

/**
 * The four parts of one sheet. It is held by the middle of its long crease: `at` is that point, `along` the direction
 * of the crease, `up` the side of the upper face, and `out` is where the coloured side faces. `open` goes from 0
 * (folded) to 1 (flat), and so does each of the two tabs.
 */
function sheet({ at, along, up, out }, open, [first, last]) {
  const lean = LEAN * (1 - open);
  const face = (way) => {
    const rise = add(scale(up, Math.cos(lean)), out, -way * Math.sin(lean)); // up, along the leaning paper
    const u = scale(add(along, rise, -1), Math.SQRT1_2);
    const v = scale(add(along, rise), -Math.SQRT1_2);
    return { o: add(add(at, u, -SHORT / 2), v, -SHORT / 2), u, v };
  };
  const [upper, lower] = [face(1), face(-1)];
  const bent = (tab) => (Math.PI / 2) * (1 - tab);
  const crease = (part, ...ends) => ends.map((end) => pointAt(part, scale([...end, 0], SHORT)));
  return [
    fold(upper, ...crease(upper, [0, 0], [0, 1]), bent(first)),
    upper,
    lower,
    fold(lower, ...crease(lower, [1, 1], [1, 0]), bent(last)),
  ];
}

const mapFrame = (frame, turn) => ({ at: turn(frame.at), along: turn(frame.along), up: turn(frame.up), out: turn(frame.out) });

/** From one place to another by the shortest turn. */
function between(a, b, t) {
  const pairs = ['along', 'up', 'out'].map((key) => [a[key], b[key]]);
  const axis = pairs.reduce((sum, [p, q]) => add(sum, cross(p, q)), [0, 0, 0]);
  const angle = Math.atan2(Math.hypot(...axis), pairs.reduce((sum, [p, q]) => sum + dot(p, q), -1)) * t;
  const frame = mapFrame(a, (v) => spin(v, unit(axis), angle));
  return { ...frame, at: add(scale(a.at, 1 - t), b.at, t) };
}

const WALL = -0.44 * SIDE; // how far behind the jewel's middle the sheet of the hero is
const SHADOW = [0.34, -0.44]; // where a shadow falls, for every step away from the wall

/**
 * Everything there is to draw. `turned` are the three directions of the jewel, as the visitor sees them. `away` says for
 * each sheet how far it has been pulled out: 0 is locked in the jewel, 1 is lying flat at its `landing`
 * ({ x, y, angle, size }), and 2 is off the screen.
 */
export function arrange(turned, away, landings) {
  const turn = (a) => add(add(scale(turned[0], a[0]), turned[1], a[1]), turned[2], a[2]);
  const gone = away.map((a) => smooth(a * 1.4));
  const pieces = PLACES.flatMap((place, i) => {
    const [before, after] = [(i + 2) % 3, (i + 1) % 3];
    const own = away[i];
    // Without its neighbours a sheet springs open a little, and a tab with nothing on top of it sticks out
    const slack = Math.max(gone[before], gone[after]) * (1 - gone[i]);
    const open = Math.max(smooth(own / 0.85), slack * 0.07);
    const tabs = [before, after].map((holder) => Math.max(smooth(own / 0.6), gone[holder] * (1 - gone[i]) * 0.3));

    const closed = mapFrame(place, turn);
    const slip = Math.sin(Math.PI * Math.min(1, own)) * 0.4 + slack * 0.035;
    closed.at = add(closed.at, closed.out, slip * SIDE);
    const { x, y, angle, size } = landings[i];
    const far = Math.max(0, own - 1) * 2.2 * SIDE;
    const lying = {
      at: [x + place.out[0] * far, y + place.out[1] * far, WALL + 4],
      along: [Math.cos(angle), Math.sin(angle), 0],
      up: [-Math.sin(angle), Math.cos(angle), 0],
      out: [0, 0, 1],
    };
    const down = smooth((own - 0.1) / 0.9);
    const frame = between(closed, lying, down);
    const shrink = 1 + (size - 1) * down; // lying down it is a little further away
    return sheet(frame, open, tabs).map(({ o, u, v }, part) => {
      const at = { o: add(frame.at, add(o, frame.at, -1), shrink), u: scale(u, shrink), v: scale(v, shrink) };
      const front = facing(at);
      // A tab lies on the inside of the face it holds
      const below = PARTS[part].name === 'tab' ? 3 : 0;
      return { at, shape: PARTS[part].shape, below, back: front[2] < 0, light: brightness(front) };
    });
  });
  const shadow = pieces.map(({ at, shape }) => {
    const points = shape.map((p) => {
      const [x, y, z] = pointAt(at, p);
      return [x + SHADOW[0] * (z - WALL), y + SHADOW[1] * (z - WALL)];
    });
    return `M${anticlockwise(points).map(([x, y]) => `${x.toFixed(1)} ${(-y).toFixed(1)}`).join('L')}Z`;
  });
  return { pieces, order: stack(pieces, 40), shadow: shadow.join('') };
}
