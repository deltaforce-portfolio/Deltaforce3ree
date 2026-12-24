import { useEffect, useRef, useState } from 'react';
import { COLS, ROWS, SCRIBBLE, blank, draw, isEnough, toText } from './signature.js';
import './Signing.css';

/** The line to sign on. Draw on it, or press the button. `signature` is the visitor's own, once there is one. */
export default function Signing({ signature, what, onSign }) {
  const pen = useRef(null); // where it last touched the pad
  const done = useRef(0);
  const [cells, setCells] = useState(blank);
  const latest = useRef(cells); // for handlers that run between two renders
  useEffect(() => () => clearTimeout(done.current), []);

  const show = (next) => {
    latest.current = next;
    setCells(next);
  };
  const at = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    return [((event.clientX - box.left) / box.width) * COLS, ((event.clientY - box.top) / box.height) * ROWS];
  };
  // Most signatures have more than one stroke, so it waits a moment before it takes it as finished
  const lift = () => {
    if (!pen.current) return;
    pen.current = null;
    done.current = setTimeout(() => {
      if (isEnough(latest.current)) onSign(toText(latest.current));
      else show(blank());
    }, 900);
  };

  return (
    <div className="signing">
      <div
        className="signature signature--pad"
        aria-hidden="true"
        onPointerDown={(event) => {
          if (event.button) return;
          clearTimeout(done.current);
          event.currentTarget.setPointerCapture(event.pointerId);
          pen.current = at(event);
        }}
        onPointerMove={(event) => {
          if (!pen.current) return;
          const point = at(event);
          show(draw(latest.current, pen.current, point));
          pen.current = point;
        }}
        onPointerUp={lift}
        onPointerCancel={lift}
      >
        <pre>{toText(cells)}</pre>
      </div>
      <button type="button" className="btn" onClick={() => onSign(signature ?? SCRIBBLE)}>
        Sign
        <span className="sr-only"> {what}</span>
      </button>
    </div>
  );
}

/** A signature that has been given. */
export const Signed = ({ signature }) => (
  <div className="signature" aria-hidden="true">
    <pre>{signature}</pre>
  </div>
);
