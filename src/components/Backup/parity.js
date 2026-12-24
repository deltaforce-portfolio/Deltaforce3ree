/*
 * The arithmetic that lets a server lose a disk and keep the data.
 *
 * XOR, written ^, compares two numbers bit by bit and keeps the bits that differ. A number compared with itself
 * leaves nothing: a ^ a = 0. Keep the check value a ^ b ^ c next to three numbers, and any one of them may go
 * missing:
 *
 *   a ^ b ^ (a ^ b ^ c)  =  c
 *
 * What the others still hold cancels itself out. What is left over is what was lost.
 */

/** Deals a text out like cards, a letter for each in turn. Spaces fill up the last round. */
export function deal(text, players) {
  const rounds = Math.ceil(text.length / players);
  const cards = [...text.padEnd(rounds * players)];
  return Array.from({ length: rounds }, (_, round) => cards.slice(round * players, (round + 1) * players));
}

/** The check value of any number of codes. */
export const parity = (codes) => codes.reduce((sum, code) => sum ^ code, 0);

/** The codes of one round of letters, and behind them their check value. */
export function withCheck(letters) {
  const codes = letters.map((letter) => letter.charCodeAt(0));
  return [...codes, parity(codes)];
}

/** What has to stand at `place`, worked out from everything else in the round. It never looks at the place itself. */
export const rebuild = (codes, place) => parity(codes.filter((_, i) => i !== place));

/** A number as two hexadecimal digits, and as the eight bits a computer keeps it in. */
export const hex = (code) => code.toString(16).toUpperCase().padStart(2, '0');
export const bits = (code) => code.toString(2).padStart(8, '0');
