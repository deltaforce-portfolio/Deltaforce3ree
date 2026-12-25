/*
 * The star that stands for a bang. Its points are unequally long, or it would look like a cog. They are not left to
 * chance: a burst that changed its shape every time would flicker.
 */
const LENGTHS = [1, 0.83, 0.94, 0.78, 1, 0.87, 0.97, 0.8, 0.92, 0.75, 0.98, 0.85, 0.9];
const LEANS = [0, 0.16, -0.12, 0.2, -0.18, 0.08, 0.14, -0.2, 0.1, -0.06, 0.18, -0.14, 0.05];

/** Corner points around 0,0 for `count` spikes that reach 1 at most, with dents of `dent` between them. */
export function star(count, dent = 0.62) {
  return Array.from({ length: count * 2 }, (_, i) => {
    const spike = i % 2 === 0;
    const n = Math.floor(i / 2);
    const reach = spike ? LENGTHS[n % LENGTHS.length] : dent * (0.94 + 0.12 * ((n * 7) % 5) / 4);
    const angle = ((i + (spike ? LEANS[n % LEANS.length] * 2 : 0)) / count) * Math.PI - Math.PI / 2;
    return [Math.cos(angle) * reach, Math.sin(angle) * reach];
  });
}

export const toPath = (points, size) => `M${points.map((p) => p.map((v) => +(v * size).toFixed(1)).join(' ')).join('L')}Z`;
