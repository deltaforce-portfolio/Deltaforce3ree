/*
 * Penrose's impossible triangle: three bars that each look fine and together can't exist. Points are
 * shares of the three corners [left, right, top] and always add up to 10; turning the shares round
 * by one place turns the bar by a third.
 */
const BAR = [
  [9, 1, 0], [1, 9, 0], [0, 9, 1], [1, 8, 1], [1, 2, 7], [2, 2, 6], [2, 6, 2], [2, 7, 1], [8, 1, 1],
];
const HEIGHT = 8.66; // of a triangle that is 10 wide
const turned = (point, times) => (times ? turned([point[2], point[0], point[1]], times - 1) : point);
const outline = (times) =>
  BAR.map((point) => {
    const [, right, top] = turned(point, times);
    return [right + top / 2, (1 - top / 10) * HEIGHT];
  });
const BARS = [
  ['praveen', outline(0)],
  ['hemanth', outline(1)],
  ['navaneeth', outline(2)],
];

const isInside = ([x, y], corners) =>
  corners.reduce((inside, [x1, y1], i) => {
    const [x2, y2] = corners[(i + 1) % corners.length];
    const crosses = y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1;
    return crosses ? !inside : inside;
  }, false);

/* Written with the number of the error. A character is half as wide as its row is high */
const COLUMNS = 66;
const ROWS = Math.round((COLUMNS * HEIGHT) / 20);

/** One row of the drawing as pieces of one colour: [{ by, text }]. */
function row(r) {
  const pieces = [{ text: '' }];
  for (let c = 0; c < COLUMNS; c++) {
    const at = [((c + 0.5) / COLUMNS) * 10, ((r + 0.5) / ROWS) * HEIGHT];
    const by = BARS.find(([, corners]) => isInside(at, corners))?.[0];
    if (pieces.at(-1).by !== by) pieces.push({ by, text: '' });
    pieces.at(-1).text += by ? '404'[c % 3] : ' ';
  }
  return pieces;
}

/**
 * Shown by GitHub Pages for unknown URLs. Rendered to dist/404.html at build time and not part of
 * the browser bundle, so style it with utilities and the shared classes in index.css only.
 */
export default function NotFound() {
  return (
    // No line numbers and no bar here, so it takes their room as well
    <main className="section--ink -mb-(--bar) -ml-(--rail) min-h-svh bg-ink">
      <div className="wrap grid min-h-svh items-center gap-10 py-12 md:grid-cols-2">
        <div className="@container w-full max-w-xl" aria-hidden="true">
          <pre className="font-extrabold" style={{ fontSize: `calc(100cqi / ${COLUMNS} / 0.6)`, lineHeight: 1.2 }}>
            {Array.from({ length: ROWS }, (_, r) => (
              <div key={r}>
                {row(r).map(({ by, text }, i) => (
                  <span key={i} className={by && `by--${by}`}>
                    {text}
                  </span>
                ))}
              </div>
            ))}
          </pre>
        </div>
        <div className="grid justify-items-start gap-6">
          <h1 className="title">No such file.</h1>
          <p className="lead">
            You can write this triangle down, but nobody can build it. The address you asked for is the same: there is
            a link, and nothing behind it.
          </p>
          <a href={import.meta.env.BASE_URL} className="btn">
            Back to the homepage
          </a>
        </div>
      </div>
    </main>
  );
}
