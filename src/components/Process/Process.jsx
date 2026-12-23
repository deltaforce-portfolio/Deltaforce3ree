import { useEffect, useRef, useState } from 'react';
import { workflow } from '../../data/content.js';
import { prefersReducedMotion } from '../../utils/motion.js';
import { OUTLINE, roll } from './reuleaux.js';
import './Process.css';

/*
 * A project rides through the four steps on a board, and the board rides on rolling triangles. The
 * scroll position moves it. The board really is level: the maths is in reuleaux.js.
 */
const WIDE = 1000; // the drawing's width; one roller is 100 wide
const BOARD = 76; // top of the board, 176 above the drawing's bottom edge
const ROLLERS = Array.from({ length: 15 }, (_, i) => (i - 5) * 165 + 40);
const COLORS = ['red', 'green', 'blue'];

/** What rides on the board at each step: a question, a sketch, a build, a finished page. */
function Cargo({ step }) {
  const blocks = (
    <>
      <path d="M-44-78H44V-60H-44Z" />
      <path d="M-44-48H-6V-14H-44Z" />
      <path d="M8-48H44V-14H8Z" />
    </>
  );
  return (
    <g className="cargo" data-step={step}>
      <path className="cargo__flag" d="M57-88V-150L104-133 57-116" />
      <path className="cargo__sheet" d="M-60-94H60V0H-60Z" />
      <text className="cargo__question" y="-26" textAnchor="middle">
        ?
      </text>
      <g className="cargo__blocks">{blocks}</g>
    </g>
  );
}

export default function Process() {
  const scene = useRef(null);
  const list = useRef(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const still = prefersReducedMotion(); // then the page has simply arrived
    const svg = scene.current;
    const rollers = [...svg.querySelectorAll('.roller')];
    const cargo = svg.querySelector('.ride__cargo');
    const board = svg.querySelector('.ride__marks');
    const columns = window.matchMedia('(width >= 60rem)');
    let frame = 0;

    const update = () => {
      frame = 0;
      const box = svg.getBoundingClientRect();
      const height = window.innerHeight;
      let progress;
      if (columns.matches) {
        // Rides while the drawing itself crosses the screen
        progress = (height * 0.85 - box.top - box.height / 2) / (height * 0.5);
      } else {
        // The drawing stays on screen, so follow the steps passing underneath it
        const steps = list.current.getBoundingClientRect();
        progress = (height * 0.72 - steps.top) / steps.height;
      }
      progress = still ? 1 : Math.min(1, Math.max(0, progress));

      // From the middle of the first of four columns to the middle of the last, or as far as fits
      const visible = (WIDE * svg.parentElement.clientWidth) / box.width;
      const from = Math.max(visible * 0.125, 70);
      const moved = progress * (Math.min(visible * 0.875, visible - 115) - from);
      const angle = moved / 100;
      const { x, y } = roll(angle);
      const start = roll(0);
      rollers.forEach((roller, i) => {
        const at = `translate(${(ROLLERS[i] + (x - start.x) * 100).toFixed(2)} ${(190 - y * 100).toFixed(2)})`;
        roller.setAttribute('transform', `${at} rotate(${((angle * 180) / Math.PI).toFixed(2)})`);
      });
      cargo.setAttribute('transform', `translate(${(from + moved).toFixed(2)} ${BOARD})`);
      board.setAttribute('stroke-dashoffset', (-moved).toFixed(2));
      setStep(Math.min(3, Math.floor(progress * 3 + 0.5)));
    };
    const queue = () => (frame ||= requestAnimationFrame(update));

    update();
    if (!still) window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  const { y } = roll(0);

  return (
    <section id="process" aria-labelledby="process-title" className="section process">
      <div className="wrap process__head">
        <h2 id="process-title" className="title">
          These triangles roll, and nothing on top gets bumped.
        </h2>
        <p className="lead">
          The shape is as wide as a circle whichever way it turns, so whatever rides on it stays level. We like our
          projects to run the same way, in four steps.
        </p>
      </div>

      <div className="wrap process__body">
        <div className="ride">
          <svg ref={scene} viewBox={`0 -80 ${WIDE} 276`} aria-hidden="true">
            <path className="ride__ground" d="M-3000 193H4000" />
            {ROLLERS.map((x, i) => (
              <g key={x} className="roller" transform={`translate(${x} ${190 - y * 100})`}>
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
        </div>

        <ol ref={list} className="process__steps">
          {workflow.map(({ title, text }, i) => (
            <li key={title} data-on={i === step || undefined}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
