/*
 * Paper in space, shared by the jewel (hero) and the plane (process). x runs to the right, y up and z out of the
 * screen, towards the visitor.
 *
 * A piece of a sheet stays flat however the sheet is folded. So its place is only a point and two directions: where
 * the paper's own 0,0 is (`o`), and which way its x (`u`, to the right) and its y (`v`, down) run from there.
 * The coloured side is the one that shows while the paper lies in front of the visitor the right way up.
 */
export const add = (a, b, times = 1) => [a[0] + b[0] * times, a[1] + b[1] * times, a[2] + b[2] * times];
export const scale = (a, by) => [a[0] * by, a[1] * by, a[2] * by];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => scale(a, 1 / (Math.hypot(...a) || 1));

/** Slow start, slow end, and nothing outside 0 to 1. */
export const smooth = (t) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Turns a direction about an axis (of length 1), anticlockwise for whoever the axis points at. */
export const spin = (a, axis, angle) => {
  const c = Math.cos(angle);
  const turned = add(scale(a, c), cross(axis, a), Math.sin(angle));
  return add(turned, axis, dot(axis, a) * (1 - c));
};

/** Where a point of the paper is in space. */
export const pointAt = ({ o, u, v }, [x, y]) => add(add(o, u, x), v, y);

/** Turns a piece about the crease from a to b (two points in space). */
export const fold = ({ o, u, v }, a, b, angle) => {
  const axis = unit(add(b, a, -1));
  return { o: add(a, spin(add(o, a, -1), axis, angle)), u: spin(u, axis, angle), v: spin(v, axis, angle) };
};

/** The direction the coloured side faces. */
export const facing = ({ u, v }) => unit(cross(v, u));

/** Seen from straight ahead, without perspective: then a matrix is all it takes to draw whatever is on the paper. */
export const matrix = ({ o, u, v }) =>
  `matrix(${[u[0], -u[1], v[0], -v[1], o[0], -o[1]].map((n) => n.toFixed(4)).join(' ')})`;

const LIGHT = unit([-0.5, 0.62, 0.66]); // from the upper left, over the visitor's shoulder
/** How bright the side that shows is, from 0 to 1. `front` is the direction the coloured side faces. */
export const brightness = (front) => {
  const towards = dot(front, LIGHT) * (front[2] < 0 ? -1 : 1);
  return Math.min(1, Math.max(0, 0.5 + towards * 0.55));
};

const area = (points) =>
  points.reduce((sum, [x, y], i) => {
    const [p, q] = points[(i + 1) % points.length];
    return sum + (x * q - p * y) / 2;
  }, 0);

/** The same outline, always anticlockwise. */
export const anticlockwise = (points) => (area(points) < 0 ? points.toReversed() : points);

/** The part of a convex shape that lies in another one (both anticlockwise). */
const overlap = (shape, other) =>
  other.reduce((rest, [ax, ay], i) => {
    const [bx, by] = other[(i + 1) % other.length];
    const side = ([x, y]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    return rest.flatMap((p, j) => {
      const q = rest[(j + 1) % rest.length];
      const [from, to] = [side(p), side(q)];
      const kept = from >= 0 ? [p] : [];
      const share = from / (from - to);
      return from * to < 0 ? [...kept, [p[0] + (q[0] - p[0]) * share, p[1] + (q[1] - p[1]) * share]] : kept;
    });
  }, shape);

const middle = (points, axis) => points.reduce((sum, p) => sum + p[axis], 0) / points.length;

/**
 * The order to draw pieces in, from the back to the front. Paper that is folded over itself can't be sorted by its
 * middles, so any two pieces that overlap are compared right there. Smaller overlaps than `least` don't count: that
 * is only two edges touching. Every piece has its place `at` and its outline `shape`; one that is tucked in under paper
 * in the very same place says how far `below` its coloured side it counts.
 */
export function stack(pieces, least) {
  const seen = pieces.map(({ at, shape, below = 0 }) => {
    const n = cross(at.v, at.u);
    const o = add(at.o, facing(at), -below);
    const points = shape.map((p) => pointAt(at, p));
    return {
      points: anticlockwise(points),
      middle: middle(points, 2),
      flat: Math.abs(n[2]) > 1e-6, // the others are seen from their edge and hide nothing
      nearness: (x, y) => o[2] - ((x - o[0]) * n[0] + (y - o[1]) * n[1]) / n[2],
    };
  });
  const behind = pieces.map(() => []); // what has to be drawn before each piece
  seen.forEach((a, i) => {
    for (let j = i + 1; j < seen.length; j++) {
      const b = seen[j];
      if (!a.flat || !b.flat) continue;
      const both = overlap(a.points, b.points);
      if (both.length < 3 || area(both) < least) continue;
      const spot = [middle(both, 0), middle(both, 1)];
      if (a.nearness(...spot) < b.nearness(...spot)) behind[j].push(i);
      else behind[i].push(j);
    }
  });

  const order = [];
  const left = new Set(pieces.keys());
  while (left.size) {
    // The farthest piece that nothing left is behind of. If pieces go round in a circle, simply the farthest.
    const free = [...left].filter((i) => !behind[i].some((j) => left.has(j)));
    const next = (free.length ? free : [...left]).reduce((a, b) => (seen[b].middle < seen[a].middle ? b : a));
    order.push(next);
    left.delete(next);
  }
  return order;
}
