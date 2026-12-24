import { pour, toCode } from '../Triangle/triangle.js';
import source from '../Triangle/triangle.js?raw';
import { site, team } from '../../data/content.js';

const code = `${source.replace(/\s+/g, ' ')} `;
const CELL = { width: 11, height: 22 }; // every program shows a character about twice as high as it is wide

/** The triangle as a plain text file: drawn in characters, with its numbers and everything that was changed. */
export function asText(points, changes) {
  const picture = pour(points, code, CELL).map(({ x, text }) => ' '.repeat(Math.round(x / CELL.width)) + text);
  const corners = points.map((point, i) => {
    const [x, y] = toCode(point).map((n) => n.toFixed(2).padStart(5));
    return `  ${team[i].name.padEnd(11)}${x} ${y}`;
  });
  const log = changes.map(({ text, by, when }, n) => `  ${String(n).padEnd(3)}${when.padEnd(8)}${by.padEnd(5)}${text}`);
  return [
    'TRIANGLE.TXT',
    `Yours. Drawn on ${__SITE_URL__}`,
    '',
    ...picture,
    '',
    'Corners',
    ...corners,
    '',
    'Changes',
    ...log,
    '',
    `Three developers. Everything in writing. ${site.email}`,
    '',
  ].join('\r\n');
}

export function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
