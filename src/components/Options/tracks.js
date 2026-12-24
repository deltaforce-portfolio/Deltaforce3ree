/*
 * The three things every program is made of, drawn in characters. ■ is a stop, ◆ is where a track splits. The names of
 * the stops come from content.js, the drawings leave room for them.
 *
 * Nobody tells the cursor its route. It reads the drawing and goes where the line goes, like a program written in
 * Befunge, a language that runs in all four directions.
 */
export const tracks = {
  new: {
    comment: '# steps',
    inWords: (stops) => stops.join(', '),
    turns: () => [],
    wide: [
      '',
      '──■─────────■─────────■─────────■─────────■─────────■─────────■────────── done ',
    ],
    tall: [
      ' ■', //
      ' ■',
      ' ■',
      ' ■',
      ' ■',
      ' ■',
      ' ■',
      ' └─ done ',
    ],
  },

  repair: {
    comment: '# a decision',
    inWords: ([look, list, ...others]) =>
      `${look}, ${list}, then a question: worth repairing? If yes, ${others.join(', ')}. If no, then we tell you so`,
    turns: (times) => [times % 2 === 0], // yes the first time, no the second
    wide: [
      '                      Worth repairing?',
      '──■─────────■─────────◆── yes ──■─────────■─────────■─────────■────────┬─ done ',
      '                      │                                                │',
      '                      └── no, then we tell you so ─────────────────────┘',
    ],
    tall: [
      ' ■',
      ' ■',
      ' ◆  Worth repairing? ───────┐',
      ' │  yes            no, then │',
      ' ■                  we tell │',
      ' ■                   you so │',
      ' ■                          │',
      ' ■                          │',
      ' ├──────────────────────────┘',
      ' └─ done ',
    ],
  },

  upkeep: {
    comment: '# a loop',
    inWords: ([agreement, updates, report, , , review]) =>
      `${agreement}, then ${updates} and ${report} again and again for as long as you like, then ${review}`,
    turns: () => [true, false], // once more, then on
    wide: [
      '                      ┌──────────────◀──────────────┐',
      '                      │   for as long as you like   │',
      '──■───────────────────■───────────────────■─────────◆─────────■────────── done ',
    ],
    tall: [
      ' ■',
      ' ■          ◀───────────────┐',
      ' │  for as long as you like │',
      ' ■                          │',
      ' ◆──────────────────────────┘',
      ' ■',
      ' └─ done ',
    ],
  },
};

const RIGHT = [1, 0];
const DOWN = [0, 1];
const UP = [0, -1];

/** A wide drawing starts at its left edge and runs to the right, a tall one starts at the top and runs down. */
function entrance(rows) {
  const line = rows.findIndex((row) => row.startsWith('─'));
  return line < 0 ? { start: [1, 0], onward: DOWN } : { start: [0, line], onward: RIGHT };
}

/**
 * Every place the cursor comes past, in order. `turns` says for each ◆ on the way whether it leaves the main line
 * there. A corner works like a mirror: it swaps left and right for up and down.
 */
export function walk(rows, turns) {
  const { start, onward } = entrance(rows);
  const answers = [...turns];
  const places = [];
  let [x, y] = start;
  let heading = onward;

  while (rows[y]?.[x]) {
    const sign = rows[y][x];
    places.push({ x, y, sign });
    if ('┐└'.includes(sign)) heading = [heading[1], heading[0]];
    if ('┌┘'.includes(sign)) heading = [-heading[1], -heading[0]];
    if ('■◆┬├'.includes(sign)) heading = onward;
    if (sign === '◆' && answers.shift()) heading = aside(rows, x, y);
    x += heading[0];
    y += heading[1];
  }
  return places;
}

function aside(rows, x, y) {
  if (entrance(rows).onward === DOWN) return RIGHT;
  return rows[y + 1]?.[x] === '│' ? DOWN : UP;
}

/** The line as it runs on behind a ■ or ◆ */
export function behind(rows, x, y) {
  if (entrance(rows).onward === DOWN) return rows[y][x + 1] === '─' ? '├' : '│';
  if (rows[y - 1][x] === '│') return '┴';
  return rows[y + 1]?.[x] === '│' ? '┬' : '─';
}
