import { useRef } from 'react';
import './Die.css';

/** Where the six pips are for each side, in thirds from the left and the top. For fewer than six some share a place. */
const SIDES = {
  1: ['11', '11', '11', '11', '11', '11'],
  2: ['00', '00', '00', '22', '22', '22'],
  3: ['00', '11', '00', '22', '11', '22'],
  4: ['00', '20', '00', '22', '02', '22'],
  5: ['00', '20', '11', '11', '02', '22'],
  6: ['00', '20', '01', '21', '02', '22'],
};

/** Six questions, so a die. It shows the number of the one that is open, and picks one for whoever can't decide. */
export default function Die({ open, onAsk }) {
  const rolls = useRef(0);
  const die = useRef(null);

  const roll = () => {
    const others = [0, 1, 2, 3, 4, 5].filter((i) => i !== open);
    die.current.style.setProperty('--rolls', ++rolls.current);
    onAsk(others[Math.floor(Math.random() * others.length)]);
  };

  return (
    <div className="die">
      <button ref={die} type="button" aria-label="Roll the die to open one of the six questions" onClick={roll}>
        {SIDES[open === null ? 6 : Math.min(open, 5) + 1].map(([x, y], i) => (
          <i key={i} style={{ '--x': x, '--y': y }} aria-hidden="true" />
        ))}
      </button>
    </div>
  );
}
