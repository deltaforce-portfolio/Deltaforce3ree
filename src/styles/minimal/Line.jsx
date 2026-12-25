import { useImperativeHandle, useRef } from 'react';
import { workflow } from '../../data/content.js';
import './Line.css';

const GOLDEN = 0.618034; // its multiples never repeat, so the points look scattered but are the same every time
const POINTS = Array.from({ length: 96 }, (_, i) => ({
  '--x': (i / 95).toFixed(4),
  '--off': (((i * GOLDEN) % 1) * 2 - 1).toFixed(3), // how far from the line, up or down
}));

/**
 * What a project looks like before and after us. Ahead of the visitor the points lie all over the place; as the dot
 * passes, each one falls into line.
 */
export default function Line({ step, ref }) {
  const line = useRef(null);
  useImperativeHandle(ref, () => ({ show: (progress) => line.current.style.setProperty('--passed', progress.toFixed(4)) }), []);

  return (
    <div ref={line} className="line" aria-hidden="true">
      {POINTS.map((place) => (
        <i key={place['--x']} className="line__point" style={place} />
      ))}
      {workflow.map(({ title }, i) => (
        <i key={title} className="line__stop" style={{ '--i': i }} data-on={i <= step || undefined} />
      ))}
      <i className="line__dot" />
    </div>
  );
}
