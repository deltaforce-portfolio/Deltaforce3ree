import { useEffect, useRef, useState } from 'react';
import { services } from '../../data/content.js';
import useSeen from '../../hooks/useSeen.js';
import { animate } from '../../utils/motion.js';
import { dissect } from './dissection.js';
import './Services.css';

const START = dissect(0);

/** Each service's own piece, cropped tightly, as the marker in front of its name */
const markers = START.pieces.map(({ points }) => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { points: points.join(' '), viewBox: `${x} ${y} ${Math.max(...xs) - x} ${Math.max(...ys) - y}` };
});

export default function Services() {
  const figure = useRef(null);
  const swung = useRef(0); // where the pieces are now: 0 = triangle, 1 = square
  const seen = useSeen(figure);
  const [choice, setChoice] = useState(null);
  const [active, setActive] = useState(null);
  const square = choice ?? seen; // swings by itself the first time it is seen

  useEffect(() => {
    const draw = (t) => {
      const { pieces, hinges } = dissect(t);
      figure.current.querySelectorAll('.piece').forEach((piece, i) => {
        piece.firstChild.setAttribute('points', pieces[i].points.join(' '));
        piece.lastChild.setAttribute('transform', `translate(${pieces[i].label})`);
      });
      figure.current.querySelectorAll('circle').forEach((pin, i) => {
        pin.setAttribute('cx', hinges[i][0]);
        pin.setAttribute('cy', hinges[i][1]);
      });
    };
    const from = swung.current;
    const to = square ? 1 : 0;
    if (from === to) return undefined;
    return animate(2400 * Math.abs(to - from), (k) => {
      swung.current = from + (to - from) * k;
      draw(swung.current);
    });
  }, [square]);

  return (
    <section id="services" aria-labelledby="services-title" className="section services">
      <div className="wrap services__grid">
        <div className="services__intro">
          <h2 id="services-title" className="title">
            Four services, cut from one triangle.
          </h2>
          <p className="lead">
            Swing the pieces round and they close up as a perfect square. Nothing is added and nothing is left over. It
            is the same team, in the shape your project needs.
          </p>
        </div>

        <div className="services__figure">
          <svg ref={figure} viewBox="-112 -122 224 190" aria-hidden="true" onClick={() => setChoice(!square)}>
            {/* The tray the pieces were cut from */}
            <path className="services__tray" d="M0-115.47 100 57.74H-100Z" />
            {START.pieces.map(({ points, label }, i) => (
              <g key={services[i].title} className="piece" data-on={active === i || undefined}>
                <polygon points={points.join(' ')} />
                <text transform={`translate(${label})`} textAnchor="middle">
                  {services[i].title.split(' ').map((word, line) => (
                    <tspan key={word} x="0" y={`${line * 1.02 - 0.15}em`}>
                      {word}
                    </tspan>
                  ))}
                </text>
              </g>
            ))}
            {START.hinges.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="2.6" />
            ))}
          </svg>
          <button type="button" className="btn" onClick={() => setChoice(!square)}>
            {square ? 'Swing back to a triangle' : 'Swing into a square'}
          </button>
        </div>

        <ul className="services__list">
          {services.map(({ title, text }, i) => (
            <li key={title} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}>
              <svg viewBox={markers[i].viewBox} aria-hidden="true">
                <polygon points={markers[i].points} />
              </svg>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
