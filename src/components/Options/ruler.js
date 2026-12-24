/*
 * A three-sided ruler, drawn the way a draughtsman would: parallel lines stay parallel, so every side of it is
 * a flat drawing that has only been stretched and slanted. SVG can do that with one matrix per side, and the
 * lettering stays sharp.
 *
 * `u` runs along the ruler, `v` across a side. `turn` counts thirds of a full turn.
 */
export const SIDE = 176; // width of a side
const RADIUS = SIDE / Math.sqrt(3); // from the middle line to an edge
const rad = (degrees) => (degrees * Math.PI) / 180;

/* Lying on the table, near end on the left. Seen from above, so that the front side faces us squarely */
const YAW = rad(-17);
const PITCH = rad(30);
const lying = {
  length: 1400,
  first: 90, // where the first edge is when nothing has been turned: on top
  point(u, angle) {
    const y = RADIUS * Math.sin(rad(angle));
    const z = RADIUS * Math.cos(rad(angle));
    const near = u * Math.sin(YAW) + z * Math.cos(YAW);
    return [u * Math.cos(YAW) - z * Math.sin(YAW), -(y * Math.cos(PITCH) - near * Math.sin(PITCH))];
  },
};

/* Standing upright, for small screens. Turned a little, so that the next side shows */
const TILT = rad(24);
const standing = {
  length: 860,
  first: 140,
  point(u, angle) {
    const x = RADIUS * Math.cos(rad(angle));
    const z = RADIUS * Math.sin(rad(angle));
    return [x, u * Math.cos(TILT) + z * Math.sin(TILT)];
  },
};

const VIEWS = { lying, standing };

/** The three sides and the end of the ruler as they are seen at `turn`. */
export function sides(kind, turn) {
  const { length, first, point } = VIEWS[kind];
  const edges = [0, 1, 2].map((i) => first - (i - turn) * 120);
  const faces = edges.map((edge, i) => {
    const from = point(0, edge);
    const across = point(0, edge - 120);
    const along = point(1, edge);
    const u = [along[0] - from[0], along[1] - from[1]];
    const v = [(across[0] - from[0]) / SIDE, (across[1] - from[1]) / SIDE];
    return {
      i,
      // Seen from the front, the way across is always to the right of the way along (or the other way round)
      visible: (u[0] * v[1] - u[1] * v[0]) * (kind === 'lying' ? 1 : -1) > 0.02,
      matrix: `matrix(${[...u, ...v, ...from].map((n) => n.toFixed(4)).join(' ')})`,
    };
  });
  const end = edges.map((edge) => point(0, edge).map((n) => n.toFixed(1)).join(' '));
  return { faces, length, end: `M${end.join('L')}Z` };
}

/** Graduations along both edges of a side: long ones where the steps are, short ones in between. */
export function graduations(length, steps) {
  const start = 34;
  const gap = (length - 2 * start) / steps;
  let fine = '';
  const main = [];
  for (let i = 0; i <= steps * 10; i++) {
    const u = start + (i * gap) / 10;
    const size = i % 10 === 0 ? 46 : i % 5 === 0 ? 30 : 18;
    if (i % 10 === 0 && i < steps * 10) main.push(u);
    fine += `M${u.toFixed(1)} 0V${size}M${u.toFixed(1)} ${SIDE}V${SIDE - (i % 5 === 0 ? 20 : 12)}`;
  }
  return { fine, main };
}
