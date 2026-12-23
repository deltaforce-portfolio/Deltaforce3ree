import { lightOff, team } from '../../data/content.js';
import './Lights.css';

/**
 * What the rest of the page looks like while one person's light is switched off (see Hero.jsx):
 * their colour is taken out of everything, and a note offers to switch it back on.
 */
export default function Lights({ off, onToggle }) {
  const person = team.find((m) => m.id === off);
  return (
    <>
      {person && <div className={`tint tint--${off}`} aria-hidden="true" />}
      <div className="lights-note" role="status">
        {person && (
          <p>
            {lightOff[off]}{' '}
            <button type="button" className="link" onClick={() => onToggle(off)}>
              Switch {person.name} back on
            </button>
          </p>
        )}
      </div>
    </>
  );
}
