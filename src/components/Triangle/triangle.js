/* Hello, triangle. A triangle with a red, a green and a blue corner is the first thing every
 * graphics programmer draws. This one has a developer at each corner: Praveen is red, Hemanth
 * is green, Navaneeth is blue. The text you see on it is this file. Everything else we do is
 * written down as well.
 *
 * It lives in a space of 1000 by 780 and is scaled to fit the screen. Corners are [x, y], in
 * the order Praveen (top), Hemanth (right), Navaneeth (left).
 */
export const SIZE = { width: 1000, height: 780 };
const EDGE = 26; // corners stay this far inside
const SMALLEST = 118; // radius of the circle that always has to fit in, so it stays a triangle

const minus = (a, b) => [a[0] - b[0], a[1] - b[1]];
const length = (v) => Math.hypot(...v);
const between = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const blend = (from, to, t) => from.map((corner, i) => between(corner, to[i], t));

/** Twice the area. Negative when the corners run the other way round. */
const turn = ([a, b, c]) => (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);

/** How much of each corner there is at one point of the triangle. The three shares add up to 1. */
export function mix(points, at) {
  const [a, b, c] = points;
  const whole = turn(points);
  return [turn([at, b, c]) / whole, turn([a, at, c]) / whole, turn([a, b, at]) / whole];
}

/** Radius of the biggest circle that fits into the triangle. */
function radius(points) {
  const sides = points.map((point, i) => length(minus(points[(i + 1) % 3], point)));
  return turn(points) / (sides[0] + sides[1] + sides[2]);
}

/** Moves one corner towards `target`, as far as the triangle allows. */
export function pull(points, corner, [x, y]) {
  const keep = (n, most) => Math.round(Math.min(most - EDGE, Math.max(EDGE, n)));
  const target = [keep(x, SIZE.width), keep(y, SIZE.height)];
  const moved = (t) =>
    points.map((point, i) => (i === corner ? between(point, target, t).map(Math.round) : point));
  if (radius(moved(1)) >= SMALLEST) return moved(1);
  let [ok, tooFar] = [0, 1];
  for (let i = 0; i < 12; i++) {
    const half = (ok + tooFar) / 2;
    if (radius(moved(half)) >= SMALLEST) ok = half;
    else tooFar = half;
  }
  return moved(ok);
}

/** Where a colour starts and ends: from the opposite side straight up to its corner. */
export function ramp(points, corner) {
  const tip = points[corner];
  const from = points[(corner + 1) % 3];
  const side = minus(points[(corner + 2) % 3], from);
  const out = minus(tip, from);
  const t = (out[0] * side[0] + out[1] * side[1]) / (side[0] ** 2 + side[1] ** 2);
  const foot = [from[0] + side[0] * t, from[1] + side[1] * t];
  return { x1: foot[0], y1: foot[1], x2: tip[0], y2: tip[1] };
}

/** Pours a text into the triangle, row by row. `cell` is the size of one character. */
export function pour(points, text, cell) {
  const rows = [];
  let used = 0;
  for (let y = cell.height / 2; y < SIZE.height; y += cell.height) {
    const cuts = points.flatMap((a, i) => {
      const b = points[(i + 1) % 3];
      return a[1] > y === b[1] > y ? [] : [a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])];
    });
    if (cuts.length < 2) continue;
    const first = Math.ceil((Math.min(...cuts) + 5) / cell.width);
    const room = Math.floor((Math.max(...cuts) - 5) / cell.width) - first;
    if (room < 1) continue;
    const start = used % text.length;
    rows.push({ x: first * cell.width, y, text: (text + text).slice(start, start + room) });
    used += room;
  }
  return rows;
}

/** The numbers a graphics card wants: from -1 to 1, with the middle at 0 and up being plus. */
export const toCode = ([x, y]) => [(x / SIZE.width) * 2 - 1, 1 - (y / SIZE.height) * 2];

/** "0.20 left, 0.36 up", or '' when nothing worth writing down has happened. */
export function describe(from, to) {
  const [x, y] = minus(toCode(to), toCode(from));
  const parts = [];
  if (Math.abs(x) >= 0.01) parts.push(`${Math.abs(x).toFixed(2)} ${x < 0 ? 'left' : 'right'}`);
  if (Math.abs(y) >= 0.01) parts.push(`${Math.abs(y).toFixed(2)} ${y < 0 ? 'down' : 'up'}`);
  return parts.join(', ');
}
