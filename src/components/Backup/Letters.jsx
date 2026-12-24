import { Fragment } from 'react';
import { team } from '../../data/content.js';
import Hole from './Hole.jsx';
import { hex, rebuild } from './parity.js';

/* The columns that start a line when all of them stand on one line, on two or on four. It always ends with a word */
const STARTS = { 0: 'one two four', 4: 'four', 7: 'two four', 11: 'four' };

const letter = (code) => String.fromCharCode(code);
const SPOKEN = { ' ': 'space', ',': 'comma', '.': 'full stop' }; // screen readers tend to leave these out
const spoken = (code) => SPOKEN[letter(code)] ?? letter(code);

/** One column in words. */
function describe(codes, wanted) {
  const given = team.map(({ name }, place) => `${name} ${spoken(codes[place])}`).filter((_, place) => place !== wanted);
  const found = team[wanted] ? `. Worked out: ${spoken(rebuild(codes, wanted))}` : '';
  return `${given.join(', ')}, check value ${hex(codes.at(-1))}${found}`;
}

function Names({ wanted, ...rest }) {
  return (
    <span className="backup__names" {...rest}>
      <span>You read</span>
      {team.map(({ id, name }, place) => (
        <span key={id} className={`by--${id}`} data-away={place === wanted || undefined}>
          {name}
        </span>
      ))}
      <span>Documents</span>
    </span>
  );
}

/** Three letters of the sentence. Each hangs on a line above the row it was dealt to. Below them the check value. */
function Column({ codes, wanted, restored, ...rest }) {
  return (
    <span className="backup__column" {...rest}>
      <b>
        {team.map(({ id }, place) => {
          if (place !== wanted) return letter(codes[place]);
          return restored ? <em key={id}>{letter(rebuild(codes, place))}</em> : <Hole key={id} />;
        })}
      </b>
      {team.map(({ id }, place) => (
        <span key={id} className={`by--${id}`}>
          {' '.repeat(place)}
          {place === wanted ? <Hole /> : letter(codes[place]).replace(' ', '·')}
          {team.slice(place + 1).map((next) => (
            <i key={next.id} className="backup__wire">
              │
            </i>
          ))}
        </span>
      ))}
      <span>{hex(codes.at(-1))} </span>
    </span>
  );
}

/**
 * The sentence, the three rows it was dealt out to and the row of check values, on one grid of characters.
 * `wanted` is the place that is empty, `restored` how many columns have been worked out again, `current` the column
 * the cursor is in. It follows the mouse, a finger or, through the slider, the arrow keys.
 */
export default function Letters({ columns, wanted, restored, current, onPoint }) {
  function point({ clientX, clientY }) {
    const column = document.elementFromPoint(clientX, clientY)?.closest('[data-column]');
    if (column) onPoint(Number(column.dataset.column));
  }

  return (
    <div className="backup__letters">
      <input
        type="range"
        className="backup__slider"
        aria-label="Column"
        aria-valuetext={`${current + 1} of ${columns.length}: ${describe(columns[current], wanted)}`}
        max={columns.length - 1}
        value={current}
        onChange={(event) => onPoint(Number(event.target.value))}
      />
      <div className="backup__grid" aria-hidden="true" onPointerDown={point} onPointerMove={point}>
        {columns.map((codes, index) => (
          <Fragment key={index}>
            {STARTS[index] && <Names wanted={wanted} data-lines={STARTS[index]} />}
            <Column
              codes={codes}
              wanted={wanted}
              restored={index < restored}
              data-column={index}
              data-current={index === current || undefined}
            />
          </Fragment>
        ))}
      </div>
    </div>
  );
}
