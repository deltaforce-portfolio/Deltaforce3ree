import { useEffect, useImperativeHandle, useRef } from 'react';
import { prefersReducedMotion } from '../../utils/motion.js';
import { matrix } from './paper.js';
import { act, PIECES, STRIP } from './plane.js';
import './Plane.css';

/*
 * The origami drawing for the four steps: one sheet, four folds, and it flies (plane.js). Under it, each step is printed
 * on the page the way books about folding do it, with the creases that come next.
 */
const PRINTED = [
  { at: act(0), next: [1, 2] },
  { at: act(1 / 3), next: [3, 4] },
  { at: act(2 / 3), next: [] },
];
const FLOWN = act(1).trail;

function Printed({ at: { pieces, order }, next }) {
  return (
    <g className="printed">
      {/* Drawn twice, once with a thick line: what sticks out of the second one is the outline of the whole */}
      <path className="printed__edge" d={pieces.map(({ outline }) => outline).join('')} />
      {order.map((i) => (
        <path key={i} className={pieces[i].back ? 'printed__back' : 'printed__front'} d={pieces[i].outline} />
      ))}
      {order
        .filter((i) => !pieces[i].back)
        .map((i) => (
          <g key={i} transform={matrix(pieces[i].at)}>
            {PIECES[i].creases
              .filter(({ by }) => next.includes(by))
              .map(({ by, d }) => (
                <path key={by} className="crease" d={d} />
              ))}
          </g>
        ))}
    </g>
  );
}

/** Draws the sheet. It follows the scroll position, but never faster than hands could fold it. */
function play(svg) {
  const sheet = svg.querySelector('.plane__sheet');
  const facets = [...sheet.children].sort((a, b) => a.dataset.piece - b.dataset.piece); // drawing changes their order
  const shadow = svg.querySelector('.plane__shadow');
  const trail = svg.querySelector('.plane__trail');
  const still = prefersReducedMotion();
  let goal = 0;
  let shown = null;
  let visible = 0;
  let order = '';
  let frame = 0;
  let last = 0;

  const draw = () => {
    const plane = act(shown, visible);
    plane.pieces.forEach(({ at, back, light }, i) => {
      facets[i].setAttribute('transform', matrix(at));
      facets[i].toggleAttribute('data-back', back);
      facets[i].style.setProperty('--shine', `${(light * 100).toFixed(1)}%`);
    });
    if (order !== String(plane.order)) {
      order = String(plane.order);
      sheet.append(...plane.order.map((i) => facets[i]));
    }
    plane.done.forEach((share, i) => svg.style.setProperty(`--crease-${i + 1}`, share.toFixed(3)));
    shadow.setAttribute('d', plane.shadow);
    trail.setAttribute('d', plane.trail);
  };
  const step = (now) => {
    const passed = Math.min(0.05, (now - last) / 1000);
    last = now;
    const gap = goal - shown;
    shown += Math.sign(gap) * Math.min(Math.abs(gap) * (1 - Math.exp(-passed * 9)), passed * 0.55);
    if (Math.abs(goal - shown) < 0.0005) shown = goal;
    draw();
    frame = shown === goal ? 0 : requestAnimationFrame(step);
  };

  return {
    show(progress) {
      const strip = svg.parentElement.getBoundingClientRect();
      const wide = (STRIP.width * svg.parentElement.clientWidth) / svg.getBoundingClientRect().width;
      if (progress === goal && wide === visible) return;
      goal = progress;
      const resized = wide !== visible;
      visible = wide;
      const away = strip.bottom < 0 || strip.top > window.innerHeight;
      if (still || shown === null || away) {
        // Nobody is watching it fold
        cancelAnimationFrame(frame);
        frame = 0;
        shown = goal;
        draw();
      } else if (!frame) {
        if (resized) draw();
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    },
    stop: () => cancelAnimationFrame(frame),
  };
}

export default function Plane({ ref }) {
  const svg = useRef(null);
  const plane = useRef(null);

  useEffect(() => {
    plane.current = play(svg.current);
    return () => plane.current.stop();
  }, []);
  useImperativeHandle(ref, () => ({ show: (progress) => plane.current?.show(progress) }), []);

  return (
    <svg ref={svg} className="plane" viewBox={`0 0 ${STRIP.width} ${STRIP.height}`} aria-hidden="true">
      {PRINTED.map((step, i) => (
        <Printed key={i} {...step} />
      ))}
      <path className="printed printed__flight" d={FLOWN} />
      <path className="plane__trail" />
      <path className="plane__shadow" />
      <g className="plane__sheet">
        {PIECES.map(({ shape, creases }, i) => (
          <g key={i} className="facet facet--plane" data-piece={i}>
            <polygon points={shape.join(' ')} />
            {creases.map(({ by, d }) => (
              <path key={by} className={`crease crease--${by}`} d={d} />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
