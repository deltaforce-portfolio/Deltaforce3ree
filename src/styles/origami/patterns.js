/*
 * Patterns of Japanese paper, each from one simple shape. Every function gives the outline of one tile and its size.
 * `lines` are drawn, the others are filled.
 */
const S3 = Math.sqrt(3);
const n = (value) => +value.toFixed(2);
const path = (...steps) => steps.map((step) => (typeof step === 'number' ? n(step) : step)).join(' ');

/** Hemp leaves: a net of triangles, each with lines from its middle to its corners. */
export function asanoha(a) {
  const h = a * S3;
  const lines = [
    [0, 0, a, 0], [0, h / 2, a, h / 2], [0, 0, a, h], [a, 0, 0, h],
    // from the middles of the triangles
    [a / 2, h / 6, a / 2, (h * 5) / 6], [0, 0, 0, h / 3], [0, (h * 2) / 3, 0, h], [a, 0, a, h / 3], [a, (h * 2) / 3, a, h],
    [a / 2, h / 6, 0, 0], [a / 2, h / 6, a, 0], [a / 2, (h * 5) / 6, 0, h], [a / 2, (h * 5) / 6, a, h],
    [0, h / 3, a / 2, h / 2], [a, h / 3, a / 2, h / 2], [0, (h * 2) / 3, a / 2, h / 2], [a, (h * 2) / 3, a / 2, h / 2],
  ];
  return { width: a, height: h, d: lines.map(([x, y, p, q]) => path('M', x, y, p, q)).join(''), lines: true };
}

/** Fish scales: triangles on their base. */
export function uroko(a) {
  const h = (a * S3) / 2;
  const up = (x, y) => path('M', x, y, x + a / 2, y - h, x + a, y, 'Z');
  return { width: a, height: 2 * h, d: up(0, h) + up(-a / 2, 2 * h) + up(a / 2, 2 * h) };
}

/** Waves: rings that overlap the ones behind them. Only the parts that show are drawn. */
export function seigaiha(r) {
  const rings = [1, 0.72, 0.44];
  const wave = (x, y) => rings.map((share) => {
    const own = share * r;
    // Up to where the next row of waves covers this one
    const end = Math.atan(0.5) + Math.asin((own * own + (r * r) / 4) / (own * r * Math.sqrt(5)));
    const [dx, dy] = [own * Math.sin(end), own * Math.cos(end)];
    return path('M', x - dx, y - dy, 'A', own, own, 0, 0, 1, x + dx, y - dy);
  }).join('');
  const rows = [[r, -r / 2], [0, 0], [2 * r, 0], [r, r / 2], [0, r], [2 * r, r], [r, 1.5 * r], [0, 2 * r], [2 * r, 2 * r]];
  return { width: 2 * r, height: r, d: rows.map(([x, y]) => wave(x, y)).join(''), lines: true };
}

/** Seven treasures: circles that share their edges with their neighbours. */
export function shippo(r) {
  const circle = (x, y) => path('M', x - r, y, 'a', r, r, 0, 1, 1, 2 * r, 0, 'a', r, r, 0, 1, 1, -2 * r, 0);
  return { width: 2 * r, height: 2 * r, d: [[0, 0], [2 * r, 0], [0, 2 * r], [2 * r, 2 * r], [r, r]].map(([x, y]) => circle(x, y)).join(''), lines: true };
}

/** A tortoise's shell: hexagons, one inside the other. */
export function kikko(a) {
  const w = a * S3;
  const hexagon = (x, y, size) => `M${Array.from({ length: 6 }, (_, i) => {
    const angle = (i * Math.PI) / 3;
    return path(x + size * Math.sin(angle), y - size * Math.cos(angle));
  }).join(' ')}Z`;
  const middles = [[w / 2, a], [0, 2.5 * a], [w, 2.5 * a], [0, -a / 2], [w, -a / 2]];
  return { width: w, height: 3 * a, d: middles.map(([x, y]) => hexagon(x, y, a) + hexagon(x, y, a * 0.56)).join(''), lines: true };
}

/** Feathers of arrows. */
export function yagasuri(b) {
  const feather = (x, y) => path('M', x, y, x + b / 2, y + b / 2, x + b, y, x + b, y + b * 1.5, x + b / 2, y + b * 2, x, y + b * 1.5, 'Z');
  return { width: 2 * b, height: 3 * b, d: feather(0, 0) + feather(b, 1.5 * b) + feather(b, -1.5 * b) };
}
