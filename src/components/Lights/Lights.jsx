import { team } from '../../data/content.js';
import { useStyle } from '../../styles/style.js';
import './Lights.css';

/**
 * What the rest of the page looks like while one of us is switched off (see Hero.jsx): their colour is
 * taken out of everything, and a note offers to switch them back on.
 */
export default function Lights({ off, onToggle }) {
  const { words } = useStyle();
  const person = team.find((m) => m.id === off);
  return (
    <>
      {person && <div className={`tint tint--${off}`} aria-hidden="true" />}
      <div className="lights-note" role="status">
        {person && (
          <p>
            {words.hero.off[off]}{' '}
            <button type="button" className="link" onClick={() => onToggle(off)}>
              {words.hero.back(person.name)}
            </button>
          </p>
        )}
      </div>
    </>
  );
}
