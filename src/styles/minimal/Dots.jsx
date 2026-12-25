import { team } from '../../data/content.js';
import { useStyle } from '../style.js';

/*
 * The least it takes to show a triangle is not to draw it. Three dots each miss a slice, the slices point at each
 * other, and everybody sees a white triangle lying on top (Gaetano Kanizsa, 1955). Turn one dot away and it is gone.
 */
const TURN = { praveen: 90, hemanth: -30, navaneeth: 210 }; // from its corner to the middle, in degrees
/** A dot of radius 1 without the 60° that would lie under the corner of a triangle. It looks to the right. */
const DOT = 'M0 0 .866.5A1 1 0 1 1 .866-.5Z';

export default function Dots({ off, onToggle, children }) {
  const { words } = useStyle();
  return (
    <>
      {children}
      <div className="hero__lamps dots" role="group" aria-label="Our three dots">
        {team.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            className={`lamp lamp--${id}`}
            aria-label={`${name}'s dot`}
            aria-pressed={off !== id}
            onClick={() => onToggle(id)}
          >
            <svg viewBox="-1 -1 2 2" aria-hidden="true">
              <path d={DOT} style={{ '--turn': `${TURN[id] + (off === id ? 180 : 0)}deg` }} />
            </svg>
            <span className="lamp__name">{name}</span>
          </button>
        ))}
        <code className="dots__value" aria-hidden="true">
          triangle = {off ? 'undefined' : 'null'}
        </code>
      </div>
      <p className="hero__hint">{words.hero.hint}</p>
    </>
  );
}
