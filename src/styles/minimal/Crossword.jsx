import { useState } from 'react';
import { useStyle } from '../style.js';
import { CELLS, SIZE } from './crossword.js';
import './Crossword.css';

const EDGE = 0.04; // so the outer lines are as thick as the others

/**
 * The puzzle page. An open question writes its answer into the grid, and whoever has read all six has solved it. The
 * squares can be clicked too, but the questions beside it do the same, so it says nothing to a screen reader.
 */
export default function Crossword({ open, onAsk }) {
  const { words } = useStyle();
  const [solved, setSolved] = useState([]); // in ink, so it stays
  if (open !== null && !solved.includes(open)) setSolved([...solved, open]);

  /** Where two words cross, a click asks for the one that isn't open yet */
  const ask = (cell) => onAsk((cell.words.find(([word]) => word !== open) ?? cell.words[0])[0]);

  return (
    <div className="crossword" aria-hidden="true">
      <svg viewBox={`${-EDGE} ${-EDGE} ${SIZE.width + 2 * EDGE} ${SIZE.height + 2 * EDGE}`}>
        {CELLS.map((cell) => {
          const here = cell.words.find(([word]) => word === open);
          return (
            <g
              key={`${cell.x} ${cell.y}`}
              className="crossword__cell"
              transform={`translate(${cell.x} ${cell.y})`}
              data-on={here ? '' : undefined}
              data-known={cell.words.some(([word]) => solved.includes(word)) ? '' : undefined}
              style={{ '--i': here?.[1] ?? 0 }}
              onClick={() => ask(cell)}
            >
              <rect width="1" height="1" />
              {cell.number && (
                <text className="crossword__number" x="0.08" y="0.28">
                  {cell.number}
                </text>
              )}
              <text className="crossword__letter" x="0.5" y="0.79">
                {cell.letter}
              </text>
            </g>
          );
        })}
      </svg>
      <p>{solved.length === 6 ? words.faq.solved : words.faq.progress(solved.length)}</p>
    </div>
  );
}
