import { DEEP } from './stack.js';
import { layers } from './layers.js';

/** Longer than any plate. The style sheet cuts it to length, so the plates can be shorter on a phone. */
const long = (sign) => sign.repeat(120);

/** The same sign on every row, each time one step further to the left. */
const slope = (sign) => Array.from({ length: DEEP }, (_, row) => ' '.repeat(DEEP - 1 - row) + sign).join('\n');

const SOLID = { edge: long('─'), side: slope('/') };
const DOTTED = { edge: long('·'), side: slope('·') };
const THICKNESS = `${'▒'.repeat(DEEP + 3)}\n`.repeat(DEEP + 1);
const SHADOW = long('░');

/** Words white, signs grey, as in an editor. What has to do with paying stands out on every plate. */
function Code({ line }) {
  return line.match(/\w+|\W+/g).map((bit, index) => {
    if (/^pa(y|id)/i.test(bit)) return <b key={index}>{bit}</b>;
    return /\w/.test(bit) ? bit : <i key={index}>{bit}</i>;
  });
}

/**
 * One layer of the stack: a flat plate, seen from the front and a little from above, written in characters.
 * `absent` says why there is only an empty place.
 */
export default function Plate({ part, number, absent, marked, shaded, row, slide, ...pointing }) {
  const { language, code } = layers[part.id];
  const { edge, side } = absent ? DOTTED : SOLID;

  return (
    <div
      className="plate"
      data-off={absent ? '' : undefined}
      data-marked={marked || undefined}
      style={{ '--row-open': row, '--slide': slide, zIndex: -row }}
      {...pointing}
    >
      {!absent && <span className="plate__leader">{edge}</span>}
      <div className="plate__body">
        {!absent && <span className="plate__thickness">{THICKNESS}</span>}
        <div className="plate__top">
          <span className="plate__back">{edge}</span>
          <span className="plate__left">{side}</span>
          <span className="plate__right">{side}</span>
          {!absent && shaded && <span className="plate__shadow">{SHADOW}</span>}
          {!absent && (
            <code>
              <Code line={code} />
            </code>
          )}
        </div>
        <p className="plate__front">
          {absent && <span className="plate__lip">{edge}</span>}
          <b>
            {number} {part.name}
          </b>
          <b>{absent || language}</b>
        </p>
      </div>
    </div>
  );
}
