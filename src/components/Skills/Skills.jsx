import { useEffect, useRef, useState } from 'react';
import { bridge, skillGroups } from '../../data/content.js';
import useSeen from '../../hooks/useSeen.js';
import { animate } from '../../utils/motion.js';
import { beamEnds, beamForces, spansFor } from './truss.js';
import './Skills.css';

/*
 * Every skill is a beam in a bridge from the screen to the data. A click crosses it, and each beam
 * swells with the force it really carries at that moment (truss.js works it out): yellow beams are
 * being stretched, pink ones squeezed.
 */
const SPANS = spansFor(bridge.length);
const SPAN = 1020 / SPANS; // the drawing is always 1020 long, whatever the number of spans
const HEIGHT = SPAN * 0.866;
const START = SPANS * 0.48;

const beams = Array.from({ length: 4 * SPANS - 1 }, (_, k) => {
  const [[x1, y1], [x2, y2]] = beamEnds(k).map(([x, y]) => [x * SPAN, y * SPAN]);
  return { skill: bridge[k], x1, y1, x2, y2, angle: (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI };
});
const joints = Array.from({ length: 2 * SPANS + 1 }, (_, i) => [(i * SPAN) / 2, i % 2 ? -HEIGHT : 0]);

/** Colour and thickness for a force between -1 (squeezed) and 1 (stretched) */
const look = (force) => {
  const size = Math.min(1, Math.abs(force) * 1.15);
  return {
    stroke: `color-mix(in srgb, var(--color-${force > 0 ? 'yellow' : 'pink'}) ${Math.round(size * 100)}%, #fff)`,
    strokeWidth: 40 + size * 26,
  };
};

export default function Skills() {
  const figure = useRef(null);
  const seen = useSeen(figure);
  const [at, setAt] = useState(START); // where the click is, in spans from the left bank
  const touched = useRef(false);

  // Crosses once by itself, then waits to be dragged
  useEffect(() => {
    if (!seen) return undefined;
    return animate(4200, (t) => {
      if (touched.current) return;
      setAt(t < 0.62 ? (t / 0.62) * SPANS : SPANS - ((t - 0.62) / 0.38) * (SPANS - START));
    });
  }, [seen]);

  const move = (x) => {
    touched.current = true;
    setAt(Math.min(SPANS, Math.max(0, x)));
  };

  const forces = beamForces(SPANS, at);
  // With equal-sided triangles three beams always share the lead: the ones on the click's own half
  const most = Math.max(...forces.map(Math.abs));
  const busiest = bridge.filter((_, k) => Math.abs(forces[k]) > most - 0.005).join(', ');
  const grounded = most < 0.02; // right above a bank, the bridge carries nothing

  return (
    <section id="skills" aria-labelledby="skills-title" className="section skills">
      <div className="wrap skills__head">
        <h2 id="skills-title" className="title">
          Every click crosses this bridge.
        </h2>
        <p className="lead">
          On one side is the screen your customers touch, on the other the data behind it. Drag the click across and
          watch our skills take the weight.
        </p>
      </div>

      <div ref={figure} className="bridge">
        <svg viewBox="-62 -330 1144 400" aria-hidden="true">
          <path className="bridge__bank" d="M-4000 28H-12L-34 118H-4000ZM5020 28H1032L1054 118H5020Z" />
          {beams.map(({ x1, y1, x2, y2 }, k) => (
            <line key={k} {...{ x1, y1, x2, y2 }} style={look(forces[k])} />
          ))}
          {joints.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="27" />
          ))}
          {beams.map(
            ({ skill, x1, y1, x2, y2, angle }, k) =>
              skill && (
                <text key={k} transform={`translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${angle})`} dy="0.35em">
                  {skill}
                </text>
              ),
          )}
          <g className="bridge__click" transform={`translate(${at * SPAN} -34)`}>
            <path d="M-44-88H44V0H-44Z" />
            <path className="bridge__cursor" d="M-17-73v52l12-11 7.7 18.5 8-3.4-7.7-18.1h15Z" />
          </g>
        </svg>
        <input
          type="range"
          min="0"
          max={SPANS}
          step="0.01"
          value={at}
          onChange={(e) => move(Number(e.target.value))}
          onKeyDown={(e) => {
            // The fine steps that make dragging smooth are far too small for the arrow keys
            const step = { ArrowLeft: -0.1, ArrowDown: -0.1, ArrowRight: 0.1, ArrowUp: 0.1 }[e.key];
            if (!step) return;
            e.preventDefault();
            move(at + step);
          }}
          aria-label="Move the click across the bridge"
          aria-valuetext={grounded ? 'On solid ground' : `${busiest} carry the most`}
        />
      </div>

      <div className="wrap">
        <p className="bridge__ends">
          <span>The screen</span>
          <span>
            {grounded ? (
              'On solid ground'
            ) : (
              <>
                Carrying the most: <strong>{busiest}</strong>
              </>
            )}
          </span>
          <span>The data</span>
        </p>
        <ul className="skills__groups">
          {skillGroups.map(({ title, description, skills }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
              <p className="skills__names">{skills.join(', ')}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
