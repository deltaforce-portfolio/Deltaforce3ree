import { useEffect, useRef, useState } from 'react';
import Section from '../Section/Section.jsx';
import Triangle from '../Triangle/Triangle.jsx';
import { SIZE, mix, toCode } from '../Triangle/triangle.js';
import { team } from '../../data/content.js';
import { tell } from '../../utils/bus.js';
import './Hero.css';

const STEP = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

const digits = (n) => n.toFixed(2).padStart(5);

/** Where the pointer is, in the triangle's own space. */
function locate(event, stage) {
  const box = stage.getBoundingClientRect();
  return [((event.clientX - box.left) / box.width) * SIZE.width, ((event.clientY - box.top) / box.height) * SIZE.height];
}

/** A corner of the triangle, and whose it is. Pull it, or move it with the arrow keys. */
function Corner({ index, point, move, commit }) {
  const grip = useRef(null); // where on the corner the pointer took hold
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const { id, name } = team[index];
  const [x, y] = toCode(point);

  const finish = () => {
    if (!grip.current) return;
    grip.current = null;
    commit(index);
  };
  // A run of key presses is one change: it is written down once the keys have been quiet for a moment
  const settle = () => {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = 0;
    commit(index);
  };

  return (
    <button
      type="button"
      className={`corner corner--${id}`}
      style={{ left: `${(point[0] / SIZE.width) * 100}%`, top: `${(point[1] / SIZE.height) * 100}%` }}
      data-right={point[0] > SIZE.width * 0.62 || undefined}
      aria-label={`${name}, corner at ${x.toFixed(2)}, ${y.toFixed(2)}. Pull it, or use the arrow keys.`}
      onPointerDown={(event) => {
        if (event.button) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const at = locate(event, event.currentTarget.parentElement);
        grip.current = [at[0] - point[0], at[1] - point[1]];
      }}
      onPointerMove={(event) => {
        if (!grip.current) return;
        const at = locate(event, event.currentTarget.parentElement);
        move(index, [at[0] - grip.current[0], at[1] - grip.current[1]]);
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onKeyDown={(event) => {
        const step = STEP[event.key];
        if (!step) return;
        event.preventDefault();
        const by = event.shiftKey ? 5 : 20;
        move(index, [point[0] + step[0] * by, point[1] + step[1] * by]);
        clearTimeout(timer.current);
        timer.current = setTimeout(settle, 900);
      }}
      onBlur={settle}
    >
      <i />
      <span>{name}</span>
    </button>
  );
}

/** The program that draws the triangle. Its numbers follow the corners. */
function Code({ points, shares, last }) {
  let note = `// change ${last.n + 1} is yours`;
  if (last.by === 'you') note = `// change ${last.n}, ${last.when}: ${last.text}`;
  if (shares) note = `// here: ${team.map(({ id }, i) => `${Math.round(shares[i] * 100)}% ${id}`).join(', ')}`;
  return (
    <pre className="hero__code" aria-hidden="true">
      <i>{'// Hello, triangle: the first thing\n// every graphics programmer draws.\n// Pull one of its corners.\n'}</i>
      {'draw([\n'}
      {points.map((point, i) => {
        const [x, y] = toCode(point);
        return (
          <span key={team[i].id}>
            {'  ['}
            <b>{digits(x)}</b>, <b>{digits(y)}</b>, <span className={`by--${team[i].id}`}>{team[i].id}</span>
            {'],\n'}
          </span>
        );
      })}
      {'])'}
      {/* The hidden file .semicolon: this one is U+037E, a Greek question mark */}
      <span onClick={() => tell('run', 'lint main.js')}>{'\u037e'}</span>
      {'\n'}
      <i>{note}</i>
    </pre>
  );
}

export default function Hero({ triangle }) {
  const { points, changes, ours, move, commit, restore } = triangle;
  const [shares, setShares] = useState(null); // of the three, at the spot under the mouse
  const last = { n: changes.length - 1, ...changes.at(-1) };

  return (
    <Section id="home">
      <div
        className="hero__stage"
        onPointerMove={(event) => {
          if (event.pointerType !== 'mouse') return;
          const at = mix(points, locate(event, event.currentTarget));
          setShares(!event.buttons && at.every((share) => share > 0) ? at : null);
        }}
        onPointerLeave={() => setShares(null)}
      >
        <Triangle points={points} id="hero" />
        {points.map((point, index) => (
          <Corner key={team[index].id} index={index} point={point} move={move} commit={commit} />
        ))}
      </div>

      <div className="hero__file">
        <Code points={points} shares={shares} last={last} />
        {!ours && (
          <button type="button" className="link" onClick={() => restore(2)}>
            Put it back
          </button>
        )}
        <p role="status" className="sr-only">
          {last.by === 'you' && `Change ${last.n}: ${last.text}.`}
        </p>
      </div>

      <div className="hero__text">
        <h1 id="home-title" className="title">
          Three developers. <br />
          Everything in writing.
        </h1>
        <p className="lead">
          We design and build websites, web apps and mobile apps, and we document every project the way a large company
          would: scope, design, tests, handover.
        </p>
        <div className="hero__actions">
          <a href="#contact" className="btn">
            Start a project
          </a>
          <a href="#documents" className="link">
            See the documents
          </a>
        </div>
      </div>
    </Section>
  );
}
