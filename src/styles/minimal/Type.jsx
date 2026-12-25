import { useImperativeHandle, useRef } from 'react';
import './Type.css';

const GOLDEN = 0.618034; // its multiples never repeat, so the letters look thrown about but lie the same every time
const HALVES = ['From rough idea', 'to finished page.']; // side by side, or below each other on phones
const LETTERS = HALVES.join(' ').length;

const mess = (i) => ({
  '--x': (i / (LETTERS - 1)).toFixed(4),
  '--off': (((i * GOLDEN) % 1) * 2 - 1).toFixed(3), // how far from the line, up or down
  '--turn': `${Math.round((((i * GOLDEN * GOLDEN) % 1) * 2 - 1) * 70)}deg`,
});

/** A printer sets a line of type. The letters lie about, and as the visitor scrolls past each one drops into place. */
export default function Type({ ref }) {
  const stick = useRef(null);
  useImperativeHandle(ref, () => ({ show: (progress) => stick.current.style.setProperty('--passed', progress.toFixed(4)) }), []);

  return (
    <div className="type" aria-hidden="true">
      <div ref={stick} className="type__stick">
        {HALVES.map((half, h) => (
          <span key={half} className="type__half">
            {[...half].map((letter, i) => (
              <i key={i} style={mess(i + h * (HALVES[0].length + 1))}>
                {letter}
              </i>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
