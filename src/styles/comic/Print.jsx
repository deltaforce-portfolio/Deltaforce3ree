import { useEffect, useRef, useState } from 'react';
import { team } from '../../data/content.js';
import { prefersReducedMotion } from '../../utils/motion.js';
import { useStyle } from '../style.js';
import { print } from './halftone.js';
import { TILT, block, outline, share } from './plates.js';
import { star, toPath } from './star.js';
import './Print.css';

/*
 * The cover. One triangle, printed in three inks: every ink is a plate of its own, with its dots in rows of their
 * own direction, strongest in its owner's corner and gone at the side across from it. The plates come down one after
 * the other, and like in a cheap print they never quite fit.
 */
const PICTURE = 1.3; // the drawing is this much larger than the triangle in it (Print.css has the same number)
const ANGLES = [15, 75, 45]; // of the rows of dots. With 30° between them the inks make a pattern, not a mess
const BURST = toPath(star(17, 0.66), 100);

/** One line of code along each side, in the language each of us would use. */
const CODE = {
  right: 'def build(idea): ship(idea)',
  left: '<App builtFor={you} />',
  bottom: '.idea { display: block; }',
};

/** Fits a canvas to its place on the page. What is drawn on it can then be measured in CSS pixels. */
function prepare(canvas) {
  const { clientWidth: width, clientHeight: height } = canvas;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.fillStyle = getComputedStyle(canvas).color;
  return { ctx, width, height };
}

/** Everything that has dots. All of them are equally far apart, as they would be in one print. */
function draw(scene) {
  const find = (name) => scene.querySelector(`.print__${name}`);
  const picture = find('picture');
  const side = picture.offsetWidth / PICTURE;
  const cell = Math.max(6, side / 42);
  const x0 = picture.offsetLeft + picture.offsetWidth / 2;
  const y0 = picture.offsetTop + picture.offsetHeight / 2;

  // The sky is darkest far away from the bang
  scene.querySelectorAll('.print__sky').forEach((canvas) => {
    const sheet = prepare(canvas);
    const tone = (x, y) => Math.min(0.6, Math.max(0, Math.hypot(x - x0, y - y0) / side - 0.8) * 0.5);
    print(sheet.ctx, { ...sheet, cell, angle: 30, tone });
  });

  const glow = prepare(find('glow'));
  const middle = glow.width / 2;
  const reach = new DOMMatrix().translate(middle, middle).scale(middle / 100);
  const burst = new Path2D();
  burst.addPath(new Path2D(BURST), reach);
  glow.ctx.clip(burst);
  const tone = (x, y) => Math.max(0, Math.hypot(x - middle, y - middle) / middle - 0.44) * 1.05;
  print(glow.ctx, { ...glow, cell, angle: 30, tone });

  scene.querySelectorAll('.print__ink').forEach((canvas, i) => {
    const plate = prepare(canvas);
    const half = plate.width / 2;
    const band = new Path2D();
    band.addPath(new Path2D(outline(side)), new DOMMatrix().translate(half, half));
    plate.ctx.clip(band, 'evenodd');
    const strength = (x, y) => Math.max(0, share(i, (x - half) / side, (y - half) / side)) ** 1.25;
    print(plate.ctx, { ...plate, cell, angle: ANGLES[i], tone: strength });
  });
}

/** The three pots under the printing press. Whoever is taken away takes their colour along. */
function Pot({ person: { id, name }, on, onToggle }) {
  return (
    <button
      type="button"
      className={`lamp lamp--${id}`}
      aria-label={`${name}'s ink`}
      aria-pressed={on}
      onClick={() => onToggle(id)}
    >
      <svg className="pot" viewBox="0 0 48 54" aria-hidden="true">
        <path className="pot__glass" d="M17 14v6c-6 2-10 6-10 13v12q0 6 6 6h22q6 0 6-6V33c0-7-4-11-10-13v-6Z" />
        <path className="pot__ink" d="M9 33q8-4 15-1t15-.5V45q0 4-4 4H13q-4 0-4-4Z" />
        <path className="pot__line" d="M17 14v6c-6 2-10 6-10 13v12q0 6 6 6h22q6 0 6-6V33c0-7-4-11-10-13v-6Z" />
        <path className="pot__lid" d="M14 4h20v10H14Z" />
      </svg>
      <span className="lamp__name">{name}</span>
    </button>
  );
}

export default function Print({ hero, off, onToggle, children }) {
  const { words } = useStyle();
  const scene = useRef(null);
  // The first time the plates take turns. Later each one comes down on its own, without waiting for the others
  const [again, setAgain] = useState(false);
  if (off && !again) setAgain(true);

  useEffect(() => {
    const observer = new ResizeObserver(() => draw(scene.current));
    observer.observe(scene.current);
    observer.observe(scene.current.querySelector('.print__picture'));
    return () => observer.disconnect();
  }, []);

  // The plates slip against each other while the cursor moves
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const el = hero.current;
    const goal = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let frame = 0;
    const follow = () => {
      at.x += (goal.x - at.x) * 0.14;
      at.y += (goal.y - at.y) * 0.14;
      scene.current.style.setProperty('--slip-x', at.x.toFixed(3));
      scene.current.style.setProperty('--slip-y', at.y.toFixed(3));
      const settled = Math.abs(goal.x - at.x) + Math.abs(goal.y - at.y) < 0.01;
      frame = settled ? 0 : requestAnimationFrame(follow);
    };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const box = el.getBoundingClientRect();
      goal.x = ((e.clientX - box.left) / box.width) * 2 - 1;
      goal.y = ((e.clientY - box.top) / box.height) * 2 - 1;
      frame ||= requestAnimationFrame(follow);
    };
    el.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', onMove);
    };
  }, [hero]);

  return (
    <>
      <div ref={scene} className="print" data-off={off} data-again={again || undefined} aria-hidden="true">
        <canvas className="print__sky" />
        <div className="print__second">
          <canvas className="print__sky" />
        </div>
        <div className="print__gutter" />
        <div className="print__frame" />
        <div className="print__picture">
          <div className="print__burst">
            <svg viewBox="-100 -100 200 200">
              <path d={BURST} />
            </svg>
            <canvas className="print__glow" />
            <svg viewBox="-100 -100 200 200" className="print__edge">
              <path d={BURST} />
            </svg>
          </div>
          <svg viewBox="-650 -650 1300 1300">
            <path className="print__block" d={block(1000, [0.024, 0.03])} />
            <path className="print__paper" fillRule="evenodd" d={outline(1000)} />
          </svg>
          <div className="print__inks">
            {team.map(({ id }) => (
              <canvas key={id} className={`print__ink print__ink--${id}`} data-lifted={off === id || undefined} />
            ))}
          </div>
          <svg viewBox="-650 -650 1300 1300">
            <path className="print__line" d={outline(1000)} />
          </svg>
          <div className="print__code" style={{ rotate: `${TILT}deg` }}>
            {Object.entries(CODE).map(([side, line]) => (
              <p key={side} className={`print__code--${side}`}>
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>

      {children}

      <div className="hero__lamps" role="group" aria-label="Our three inks">
        {team.map((person) => (
          <Pot key={person.id} person={person} on={off !== person.id} onToggle={onToggle} />
        ))}
      </div>
      <p className="hero__hint">{words.hero.hint}</p>
    </>
  );
}
