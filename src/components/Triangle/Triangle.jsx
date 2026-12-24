import { SIZE, pour, ramp } from './triangle.js';
import source from './triangle.js?raw';
import './Triangle.css';

const code = `${source.replace(/\s+/g, ' ')} `;
const PEOPLE = ['praveen', 'hemanth', 'navaneeth'];

/* The same text in two sizes; Triangle.css shows the one that suits the screen */
const FINE = { name: 'fine', width: 10.2, height: 19 };
const COARSE = { name: 'coarse', width: 16.2, height: 30 };

/** The triangle, drawn with its own code. `id` keeps the colours of two triangles on one page apart. */
export default function Triangle({ points, id }) {
  const corners = points.map((point) => point.join(',')).join(' ');
  return (
    <svg viewBox={`0 0 ${SIZE.width} ${SIZE.height}`} className="triangle drawing" aria-hidden="true">
      <defs>
        {PEOPLE.map((person, i) => (
          <linearGradient key={person} id={`${id}-${person}`} gradientUnits="userSpaceOnUse" {...ramp(points, i)}>
            <stop offset="0" stopColor="#000" />
            <stop offset="0.53" className={`triangle__${person}`} />
          </linearGradient>
        ))}
      </defs>
      <g className="triangle__face">
        <polygon points={corners} />
        {PEOPLE.map((person) => (
          <polygon key={person} points={corners} fill={`url(#${id}-${person})`} />
        ))}
      </g>
      {[FINE, COARSE].map((cell) => (
        <g key={cell.name} className={`triangle__code triangle__code--${cell.name}`}>
          {pour(points, code, cell).map(({ x, y, text }) => (
            <text key={y} x={x} y={y} xmlSpace="preserve">
              {text}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
}
