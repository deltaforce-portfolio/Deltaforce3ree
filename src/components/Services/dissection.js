/*
 * Henry Dudeney's puzzle: an equilateral triangle cut into four pieces that swing on three hinges
 * and close again as a perfect square. Lengths are in units where the triangle's side is 200.
 */
const S3 = Math.sqrt(3);
const at = (x, y) => [x * 100, -y * 100]; // y points down in SVG

// The triangle A-B-C, the middles of its two upper sides, and the cuts between them and the base
const A = at(0, 0);
const B = at(1, S3);
const C = at(2, 0);
const D = at(0.5, S3 / 2);
const E = at(1.5, S3 / 2);
const j = 1.5 - Math.sqrt(S3 - 0.75); // makes the long cut E-J exactly one side of the square
const J = at(j, 0);
const K = at(j + 1, 0);
/** Where the perpendicular from p meets the long cut */
const foot = (p) => {
  const [dx, dy] = [E[0] - J[0], E[1] - J[1]];
  const t = ((p[0] - J[0]) * dx + (p[1] - J[1]) * dy) / (dx * dx + dy * dy);
  return [J[0] + dx * t, J[1] + dy * t];
};
const L = foot(D);
const M = foot(K);

const PIECES = [[A, D, L, J], [D, B, E, L], [E, C, K, M], [J, K, M]];
const TILT = Math.atan2(J[1] - E[1], E[0] - J[0]); // turns the finished square upright

const turn = ([x, y], [cx, cy], a) => {
  const [dx, dy] = [x - cx, y - cy];
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};

/** Area and centre of a polygon */
const balance = (points) => {
  let area = 0;
  let x = 0;
  let y = 0;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    const cross = p[0] * q[1] - q[0] * p[1];
    area += cross / 2;
    x += ((p[0] + q[0]) * cross) / 6;
    y += ((p[1] + q[1]) * cross) / 6;
  });
  return { area: Math.abs(area), x: x / area, y: y / area };
};

/**
 * The four pieces at `t`, from 0 (triangle) to 1 (square), with their shared centre at 0,0.
 * Each piece has its corner points and the centre where its label goes; hinges are the three pins.
 */
export function dissect(t) {
  const a = Math.PI * t;
  // The last piece hangs from the third, so it turns twice
  const moved = [
    PIECES[0].map((p) => turn(p, D, a)),
    PIECES[1],
    PIECES[2].map((p) => turn(p, E, -a)),
    PIECES[3].map((p) => turn(turn(p, K, -a), E, -a)),
  ];
  const hinges = [D, E, turn(K, E, -a)];

  const parts = moved.map(balance);
  const total = parts.reduce((sum, p) => sum + p.area, 0);
  const centre = [
    parts.reduce((sum, p) => sum + p.x * p.area, 0) / total,
    parts.reduce((sum, p) => sum + p.y * p.area, 0) / total,
  ];
  const place = (p) => {
    const [x, y] = turn(p, centre, TILT * t);
    return [+(x - centre[0]).toFixed(2), +(y - centre[1]).toFixed(2)];
  };
  return {
    pieces: moved.map((points, i) => ({
      points: points.map(place),
      label: place([parts[i].x, parts[i].y]),
    })),
    hinges: hinges.map(place),
  };
}
