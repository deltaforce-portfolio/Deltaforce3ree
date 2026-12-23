/**
 * The logo's delta as a three-sided pyramid seen from above, filled with code. Each face holds one
 * team member's kind of code. Returns one character and one shade (0 = ink … 15 = faint) per cell.
 */
const GAP = 0.045; // width of the empty seams between the faces

// `shades` = darkest and lightest shade of the face. `code` needs snippets of 1 and 2 characters,
// so that every row can be filled exactly without cutting a word in half.
const FACES = {
  // Praveen: Python
  left: {
    shades: [0, 2],
    code: [
      ':', '=', 'if', 'in', '()', 'or', 'def', 'for', 'try', 'and', 'self', 'None', 'with', 'True', 'class', 'yield',
      'async', 'print', 'import', 'return', 'lambda', 'def run', '__init__', 'x = a[1]', 'import os', 'rows = []',
      'def main():', 'return data', 'for x in xs:', 'await fetch()', 'print(result)', 'for row in rows:', 'async def run():',
      'with open(f):', 'if self.ready:', 'data = load(url)', 'import pandas as pd', 'return model(data)',
    ],
  },
  // Hemanth: JavaScript and React
  right: {
    shades: [4, 6],
    code: [
      ';', '}', '=>', '{}', '&&', '[]', 'let', 'map', 'new', 'null', 'true', 'else', 'const', 'async', 'await',
      'export', 'return', 'import', '<App />', '() => {', 'useRef()', 'onClick()', '...props', 'let i = 0;', 'fetch(url)', 'useState(0)',
      'const team =', 'return <App/>', 'if (!user) {', 'items.map(fn)', 'await res.json()', 'export default', 'useEffect(() =>',
      'const [on, set] =', 'export const site =', 'import React from',
    ],
  },
  // Navaneeth: HTML and CSS
  bottom: {
    shades: [7, 9],
    code: [
      '{', '}', '/>', '{}', '<p>', '<a>', '<h1>', '</a>', '<ul>', '<nav>', 'main{', '<main>', '</div>', '</main>', ':root {',
      '<header>', 'gap: 1rem;', '</section>', '.hero { }', 'opacity: 1;', 'display: grid;', 'margin: 0 auto;',
      '<div class="grid">', '<section id="team">', 'background: #d6ff3f;', '<button type="submit">', '@media (width >= 40rem)',
      'transition: color 0.2s;', '<img src="delta.svg" alt="">', 'grid-template-columns: 1fr 1fr;',
      'font-size: clamp(2rem, 8vw, 7rem);',
    ],
  },
};

/**
 * Fills exactly `width` characters with whole snippets, one space apart. Prefers long snippets, and
 * among those the ones used least so far (`uses` counts them), so the face doesn't repeat itself.
 */
function fillRow(code, width, uses) {
  const count = (snippet) => uses.get(snippet) ?? 0;
  let text = '';
  while (text.length < width) {
    const room = width - text.length;
    // Must finish the row, or leave space for a separator and at least one more character
    const fits = code.filter((s) => s.length === room || s.length <= room - 2);
    const longest = Math.max(...fits.map((s) => s.length));
    const next = fits
      .filter((s) => s.length >= longest * 0.5)
      .reduce((best, s) => (count(s) < count(best) || (count(s) === count(best) && s.length > best.length) ? s : best));
    uses.set(next, count(next) + 1);
    text += next;
    if (text.length < width) text += ' ';
  }
  return text;
}

export function deltaCode(cols, rows) {
  const cells = Array(cols * rows).fill(' ');
  const shades = new Uint8Array(cols * rows);
  const uses = new Map();

  for (let row = 0; row < rows; row++) {
    const runs = {}; // face → the cells it covers in this row
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) / cols;
      const y = (row + 0.5) / rows;
      // Barycentric weights of the triangle's corners: all positive = inside, smallest = which face
      const top = 1 - y;
      const right = x - top / 2;
      const left = 1 - top - right;
      const [nearest, second] = [top, right, left].sort((a, b) => a - b);
      if (nearest < 0 || second - nearest < GAP) continue;
      const face = nearest === top ? 'bottom' : nearest === right ? 'left' : 'right';
      const [dark, light] = FACES[face].shades;
      const i = row * cols + col;
      shades[i] = Math.round(dark + (light - dark) * nearest * 3);
      (runs[face] ??= []).push(i);
    }
    for (const [face, run] of Object.entries(runs)) {
      const text = fillRow(FACES[face].code, run.length, uses);
      run.forEach((cell, n) => (cells[cell] = text[n]));
    }
  }
  return { cells: cells.join(''), shades };
}
