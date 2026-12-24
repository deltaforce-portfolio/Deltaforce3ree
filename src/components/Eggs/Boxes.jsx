import { useEffect, useState } from 'react';
import { find } from './eggs.js';
import { listen } from '../../utils/bus.js';

const KONAMI = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a';

/** Draws the outline of every box on the page and names the one under the mouse, like the inspector of a browser. */
export default function Boxes() {
  const [on, setOn] = useState(false);
  const [box, setBox] = useState(null); // the one the mouse is on, in the coordinates of the page

  useEffect(() => {
    let keys = [];
    const toggle = () => setOn((now) => !now);
    const onKey = ({ key }) => {
      keys = [...keys, key.length === 1 ? key.toLowerCase() : key].slice(-10);
      if (keys.join(' ') === KONAMI) toggle();
      if (key === 'Escape') setOn(false);
    };
    window.addEventListener('keydown', onKey);
    const stop = listen('debug', toggle);
    return () => {
      window.removeEventListener('keydown', onKey);
      stop();
    };
  }, []);

  useEffect(() => {
    if (!on) return undefined;
    find('konami');
    document.documentElement.dataset.boxes = '';
    const point = ({ target }) => {
      if (!(target instanceof Element) || target.closest('.boxes')) return;
      const { left, top, width, height } = target.getBoundingClientRect();
      const name = [target.localName, ...target.classList].slice(0, 2).join('.');
      setBox({
        name: `${name}  ${Math.round(width)} × ${Math.round(height)}`,
        place: { left: left + window.scrollX, top: top + window.scrollY, width, height },
      });
    };
    window.addEventListener('pointerover', point);
    return () => {
      window.removeEventListener('pointerover', point);
      delete document.documentElement.dataset.boxes;
    };
  }, [on]);

  if (!on) return null;
  return (
    <aside className="boxes" aria-label="Inspector">
      {box && (
        <div className="boxes__box" style={box.place} aria-hidden="true">
          <span>{box.name}</span>
        </div>
      )}
      <p>
        Every box on this page. Point at one.
        <button type="button" className="link" onClick={() => setOn(false)}>
          Switch off
        </button>
      </p>
    </aside>
  );
}
