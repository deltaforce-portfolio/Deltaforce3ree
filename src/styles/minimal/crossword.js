/*
 * Six questions, and one word for each of them that says what its answer comes down to. In the order of `faqs` in
 * content.js, so whoever changes an answer there should look here too.
 */
const WORDS = [
  { word: 'QUOTE', x: 0, y: 5 },
  { word: 'SCHEDULE', x: 1, y: 0, down: true },
  { word: 'IDEA', x: 4, y: 3, down: true },
  { word: 'YES', x: 6, y: 4 },
  { word: 'THREE', x: 7, y: 0, down: true },
  { word: 'SUPPORT', x: 1, y: 0 },
];

const found = new Map();
WORDS.forEach(({ word, x, y, down }, w) => {
  [...word].forEach((letter, i) => {
    const place = down ? [x, y + i] : [x + i, y];
    const cell = found.get(place.join()) ?? { x: place[0], y: place[1], letter, words: [], starts: false };
    if (cell.letter !== letter) throw new Error(`The crossword does not cross at ${place}`);
    cell.words.push([w, i]);
    cell.starts ||= i === 0;
    found.set(place.join(), cell);
  });
});

/** Every square with a letter, row by row: { x, y, letter, words: [[which word, which letter of it]], number } */
export const CELLS = [...found.values()].sort((a, b) => a.y - b.y || a.x - b.x);
let number = 0;
CELLS.forEach((cell) => {
  if (cell.starts) cell.number = ++number;
});

export const SIZE = { width: 9, height: 8 };
