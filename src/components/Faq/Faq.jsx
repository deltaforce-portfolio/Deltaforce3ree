import { useEffect, useRef, useState } from 'react';
import { faqs } from '../../data/content.js';
import { scenes } from '../../styles/scenes.js';
import { useStyle } from '../../styles/style.js';
import { animate } from '../../utils/motion.js';
import { pinch } from './flexagon.js';
import './Faq.css';

/*
 * Six questions on a hexaflexagon, a folded paper hexagon that turns inside out to show another side.
 * Its six sides are the six colours three lights make, in the order of the colour wheel. The full
 * questions beside it do the same as the sides, so the paper is only a second way in.
 */
const SIZE = 100;
const flat = pinch(0);
const outline = ({ points }) => points.map(([x, y]) => `${x * SIZE},${y * SIZE}`).join(' ');
/** Middle of a side's label, a little outside the triangle's own middle */
const labelAt = ({ points: [, a, b] }) => `${(a[0] + b[0]) * 0.365 * SIZE} ${(a[1] + b[1]) * 0.365 * SIZE}`;

export default function Faq() {
  const [open, setOpen] = useState(null);
  const paper = useRef(null);
  const face = useRef(null); // the side that is up now; becomes `open` halfway through the turn
  const viaPaper = useRef(false);
  const { style, words } = useStyle();
  const { Questions } = scenes[style];

  useEffect(() => {
    if (open === face.current) return undefined;
    const svg = paper.current;
    const sides = [...svg.querySelectorAll('.side')];

    const turn = (t) => {
      if (t >= 0.5 && face.current !== open) {
        face.current = open;
        svg.dataset.face = open ?? '';
        sides.forEach((side, i) => side.toggleAttribute('data-on', i === open));
      }
      // It turns a sixth on the way. The closed star looks the same from either set of corners, so
      // swapping them there lets the new side open upright.
      const opening = t < 0.5 ? 0 : 1;
      const amount = 0.93 * (1 - Math.abs(2 * t - 1)); // fully closed it would be edge-on and vanish
      svg.style.setProperty('--ink', Math.max(0, 1 - amount * 2.2));
      svg.firstChild.setAttribute('transform', `rotate(${60 * (t - opening)})`);
      const triangles = pinch(amount, opening);
      sides.forEach((side, i) => {
        const triangle = triangles[i];
        const [fill, shade] = side.querySelectorAll('polygon');
        fill.setAttribute('points', outline(triangle));
        shade.setAttribute('points', outline(triangle));
        shade.style.opacity = Math.min(0.6, Math.abs(1 - triangle.light) * 0.7);
      });
    };

    const stop = animate(1000, (t) => {
      turn(t);
      // On phones the list is below the paper, so bring the answer up if it is off the screen
      if (t === 1 && viaPaper.current) document.getElementById(`answer-${open}`)?.scrollIntoView({ block: 'nearest' });
    });
    return () => {
      stop();
      turn(1); // asked something else halfway: put this one down flat first
    };
  }, [open]);

  const ask = (i, byPaper = false) => {
    viaPaper.current = byPaper;
    setOpen(i === open ? null : i);
  };

  return (
    <section id="faq" aria-labelledby="faq-title" className="section faq">
      <div className="wrap faq__grid">
        <div className="faq__head">
          <h2 id="faq-title" className="title">
            {words.faq.title}
          </h2>
          <p className="lead">{words.faq.lead}</p>
        </div>

        <svg ref={paper} viewBox="-102 -89 204 178" className="paper" data-face="" aria-hidden="true">
          <g>
            {faqs.slice(0, 6).map(({ short }, i) => (
              <g key={short} className="side" onClick={() => ask(i, true)}>
                <polygon points={outline(flat[i])} />
                <polygon className="side__shade" points={outline(flat[i])} />
                <text transform={`translate(${labelAt(flat[i])})`} dy="0.35em">
                  {short}
                </text>
              </g>
            ))}
          </g>
        </svg>

        {Questions && <Questions open={open} onAsk={(i) => ask(i, true)} />}

        <ul className="faq__list">
          {faqs.map(({ question, answer: text }, i) => (
            <li key={question} data-on={i === open || undefined}>
              <button type="button" aria-expanded={i === open} aria-controls={`answer-${i}`} onClick={() => ask(i)}>
                <span aria-hidden="true" />
                {question}
              </button>
              <p id={`answer-${i}`}>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
