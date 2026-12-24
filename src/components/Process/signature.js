/*
 * A signature made of characters. While the visitor draws, every cell the line runs through gets the character that
 * leans the way the line does there.
 */
export const COLS = 36;
export const ROWS = 7;
const ENOUGH = 8; // cells. A dot is not a signature

/** For whoever presses the button instead of drawing. */
export const SCRIBBLE = [
  '       _',
  '      / \\       /\\',
  '     /   |  /| /  \\  /\\     _',
  '    /    / / |/    \\/  \\/\\/ \\__',
  '   / ___/_/',
  ' _/_/',
  '/',
].join('\n');

export const blank = () => Array.from({ length: ROWS }, () => Array(COLS).fill(' '));
export const toText = (cells) => cells.map((row) => row.join('').trimEnd()).join('\n');
export const isEnough = (cells) => cells.flat().filter((cell) => cell !== ' ').length >= ENOUGH;

/** `x` and `y` are steps in cells, and a cell is twice as high as it is wide. `depth` is how far down in its cell the line runs. */
function character(x, y, depth) {
  const steepness = (Math.abs(y) * 2) / (Math.abs(x) || 0.001);
  if (steepness > 2.4) return '|';
  if (steepness > 0.5) return x * y > 0 ? '\\' : '/';
  if (depth < 0.3) return '\u00af'; // a line along the top of the cell
  return depth > 0.65 ? '_' : '-';
}

/** Draws a line between two points, given in cells, and returns the new grid. */
export function draw(cells, from, to) {
  const next = cells.map((row) => [...row]);
  const [x, y] = [to[0] - from[0], to[1] - from[1]];
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x), Math.abs(y)) * 4));
  for (let i = 0; i <= steps; i++) {
    const at = [from[0] + (x * i) / steps, from[1] + (y * i) / steps];
    const [col, row] = at.map(Math.floor);
    if (next[row]?.[col] !== undefined) next[row][col] = character(x, y, at[1] - row);
  }
  return next;
}

/**
 * The fingerprint of a signed document, a hash: the same text always gives the same one, and one changed letter
 * gives another. Only the first seven characters, as programmers write them. Empty where the browser can't do it.
 */
export async function fingerprint(text) {
  if (!globalThis.crypto?.subtle) return '';
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(hash)].slice(0, 4).map((byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 7);
}
