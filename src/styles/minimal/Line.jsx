import { useImperativeHandle, useRef } from 'react';
import { workflow } from '../../data/content.js';

/** One straight line through the four steps, and a dot that is always exactly where the visitor is. */
export default function Line({ step, ref }) {
  const line = useRef(null);
  useImperativeHandle(ref, () => ({ show: (progress) => line.current.style.setProperty('--at', progress.toFixed(4)) }), []);

  return (
    <div ref={line} className="line" aria-hidden="true">
      <i className="line__way" />
      {workflow.map(({ title }, i) => (
        <i key={title} className="line__stop" style={{ '--i': i }} data-on={i <= step || undefined} />
      ))}
      <i className="line__dot" />
    </div>
  );
}
