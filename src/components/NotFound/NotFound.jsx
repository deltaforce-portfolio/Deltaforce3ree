/*
 * Penrose's impossible triangle: three bars that each look fine and together can't exist. Points are
 * shares of the three corners [left, right, top] and always add up to 10; turning the shares round
 * by one place turns the bar by a third.
 */
const BAR = [
  [9, 1, 0], [1, 9, 0], [0, 9, 1], [1, 8, 1], [1, 2, 7], [2, 2, 6], [2, 6, 2], [2, 7, 1], [8, 1, 1],
];
const turned = (point, times) => (times ? turned([point[2], point[0], point[1]], times - 1) : point);
const outline = (times) =>
  BAR.map((point) => {
    const [, right, top] = turned(point, times);
    return `${(right + top / 2).toFixed(2)},${((10 - top) * 0.866).toFixed(2)}`;
  }).join(' ');

/**
 * Shown by GitHub Pages for unknown URLs. Rendered to dist/404.html at build time and not part of
 * the browser bundle, so style it with utilities and the shared classes in index.css only.
 */
export default function NotFound() {
  return (
    <main className="wrap grid min-h-svh items-center gap-10 py-12 md:grid-cols-2">
      <svg viewBox="0.4 0.7 9.2 8.1" className="w-full max-w-xl" aria-hidden="true">
        {['red', 'green', 'blue'].map((color, i) => (
          <polygon key={color} points={outline(i)} style={{ fill: `var(--color-${color})` }} />
        ))}
      </svg>
      <div className="grid justify-items-start gap-6">
        <h1 className="title">This page is impossible.</h1>
        <p className="lead">
          You can draw this triangle, but nobody can build it. The address you asked for is the same: there is a link,
          and nothing behind it.
        </p>
        <a href={import.meta.env.BASE_URL} className="btn">
          Back to the homepage
          <span className="btn__tip" aria-hidden="true" />
        </a>
      </div>
    </main>
  );
}
