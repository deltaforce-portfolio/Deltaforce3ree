import { useImperativeHandle, useRef } from 'react';
import { OUTLINE, roll } from './reuleaux.js';

/*
 * The common style's drawing for the four steps. A project rides through them on a board, and the board rides on
 * rolling triangles. The board really is level: the maths is in reuleaux.js.
 */
const WIDE = 1000; // the drawing's width; one roller is 100 wide
const BOARD = 76; // top of the board, 176 above the drawing's bottom edge
const ROLLERS = Array.from({ length: 15 }, (_, i) => (i - 5) * 165 + 40);
const COLORS = ['red', 'green', 'blue'];
const START = roll(0);

/** What rides on the board at each step: a question, a sketch, a build, a finished page. */
export function Cargo({ step }) {
  return (
    <g className="cargo" data-step={step}>
      <path className="cargo__flag" d="M57-88V-150L104-133 57-116" />
      <path className="cargo__sheet" d="M-60-94H60V0H-60Z" />
      <text className="cargo__question" y="-26" textAnchor="middle">
        ?
      </text>
      <g className="cargo__blocks">
        <path d="M-44-78H44V-60H-44Z" />
        <path d="M-44-48H-6V-14H-44Z" />
        <path d="M8-48H44V-14H8Z" />
      </g>
    </g>
  );
}

export default function Rollers({ step, ref }) {
  const scene = useRef(null);

  useImperativeHandle(ref, () => ({
    show(progress) {
      const svg = scene.current;
      // From the middle of the first of four columns to the middle of the last, or as far as fits
      const visible = (WIDE * svg.parentElement.clientWidth) / svg.getBoundingClientRect().width;
      const from = Math.max(visible * 0.125, 70);
      const moved = progress * (Math.min(visible * 0.875, visible - 115) - from);
      const angle = moved / 100;
      const { x, y } = roll(angle);
      svg.querySelectorAll('.roller').forEach((roller, i) => {
        const at = `translate(${(ROLLERS[i] + (x - START.x) * 100).toFixed(2)} ${(190 - y * 100).toFixed(2)})`;
        roller.setAttribute('transform', `${at} rotate(${((angle * 180) / Math.PI).toFixed(2)})`);
      });
      svg.querySelector('.ride__cargo').setAttribute('transform', `translate(${(from + moved).toFixed(2)} ${BOARD})`);
      svg.querySelector('.ride__marks').setAttribute('stroke-dashoffset', (-moved).toFixed(2));
    },
  }));

  return (
    <svg ref={scene} className="common-only" viewBox={`0 -80 ${WIDE} 276`} aria-hidden="true">
      <path className="ride__ground" d="M-3000 193H4000" />
      {ROLLERS.map((x, i) => (
        <g key={x} className="roller" transform={`translate(${x} ${190 - START.y * 100})`}>
          <path d={OUTLINE} style={{ fill: `var(--color-${COLORS[i % 3]})` }} />
          <path className="roller__eye" d="M0-24 20.8 12H-20.8Z" />
        </g>
      ))}
      <path className="ride__board" d="M-3000 83H4000" />
      <path className="ride__marks" d="M-3000 83H4000" strokeDasharray="4 61" />
      <g className="ride__cargo" transform={`translate(${WIDE / 8} ${BOARD})`}>
        <Cargo step={step} />
      </g>
    </svg>
  );
}
