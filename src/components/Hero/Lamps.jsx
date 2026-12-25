import { useEffect, useRef } from 'react';
import { styles, team } from '../../data/content.js';
import { prefersReducedMotion } from '../../utils/motion.js';

/*
 * The common style's hero. A white wall lit by three lamps: red (Praveen), green (Hemanth) and blue (Navaneeth).
 * A triangle floats in front of it. Where it blocks one lamp the other two still shine, so every lamp leaves a
 * shadow in the colour the other two make, and where shadows cross the colours are mixed again.
 *
 * Each lamp is one layer: the wall in that lamp's colour with the shadow in black. The layers are
 * added together, as light is. CSS perspective is exactly how a lamp throws a shadow, with
 * `perspective-origin` as the place it hangs, so the browser works out the shadows by itself.
 */

/** One line of code along each side, in the language each of us would use. */
const CODE = [
  [['def ', 'pink'], ['build', 'cyan'], ['(idea): '], ['ship', 'cyan'], ['(idea)']],
  [['<'], ['App ', 'cyan'], ['builtFor', 'yellow'], ['={you} />']],
  [['.idea ', 'yellow'], ['{ '], ['display', 'cyan'], [': block; }']],
];

function Triangle({ code }) {
  return (
    <div className="delta">
      <svg viewBox="0 0 100 86.6">
        <path fillRule="evenodd" d="M50 0 100 86.6H0ZM50 32 27.71 70.6H72.29Z" />
      </svg>
      {code &&
        CODE.map((line, i) => (
          <p key={i} className={`delta__code delta__code--${i + 1}`}>
            {line.map(([text, color]) => (
              <span key={text} style={color && { color: `var(--color-${color})` }}>
                {text}
              </span>
            ))}
          </p>
        ))}
    </div>
  );
}

/** Drag to move the light, click to switch it off. Arrow keys move it too. */
function Lamp({ person, on, onToggle, wall }) {
  const dragged = useRef(false);

  const moveTo = (x, y) => {
    const clamp = (v) => `${Math.min(95, Math.max(5, v)).toFixed(2)}%`;
    wall.current.style.setProperty(`--${person.id}-x`, clamp(x));
    wall.current.style.setProperty(`--${person.id}-y`, clamp(y));
  };
  const onPointerMove = (e) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (!dragged.current && Math.hypot(e.movementX, e.movementY) < 1) return;
    dragged.current = true;
    const box = wall.current.getBoundingClientRect();
    moveTo(((e.clientX - box.left) / box.width) * 100, ((e.clientY - box.top) / box.height) * 100);
  };
  const onKeyDown = (e) => {
    const step = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
    if (!step) return;
    e.preventDefault();
    const box = wall.current.getBoundingClientRect();
    const bulb = e.currentTarget.firstChild.getBoundingClientRect();
    const x = ((bulb.left + bulb.width / 2 - box.left) / box.width) * 100;
    const y = ((bulb.top + bulb.height / 2 - box.top) / box.height) * 100;
    moveTo(x + step[0], y + step[1]);
  };

  return (
    <button
      type="button"
      className={`lamp lamp--${person.id}`}
      aria-label={`${person.name}'s light. Arrow keys move it.`}
      aria-pressed={on}
      onPointerDown={(e) => {
        dragged.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={onPointerMove}
      onKeyDown={onKeyDown}
      onClick={() => !dragged.current && onToggle(person.id)}
    >
      <span className="lamp__bulb" aria-hidden="true" />
      <span className="lamp__name">{person.name}</span>
    </button>
  );
}

export default function Lamps({ hero: wall, off, onToggle, children }) {
  // The triangle turns towards the cursor, and the cursor itself throws three shadows
  useEffect(() => {
    const el = wall.current;
    // Nothing needs to move while the hero is off screen
    const watch = new IntersectionObserver(([entry]) => el.toggleAttribute('data-paused', !entry.isIntersecting));
    watch.observe(el);
    if (prefersReducedMotion()) return () => watch.disconnect();

    const aim = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };
    let frame = 0;
    const follow = () => {
      tilt.x += (aim.x - tilt.x) * 0.1;
      tilt.y += (aim.y - tilt.y) * 0.1;
      el.style.setProperty('--tilt-x', `${tilt.x.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${tilt.y.toFixed(2)}deg`);
      const settled = Math.abs(aim.x - tilt.x) + Math.abs(aim.y - tilt.y) < 0.05;
      frame = settled ? 0 : requestAnimationFrame(follow);
    };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const box = el.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      el.style.setProperty('--mouse-x', `${x}px`);
      el.style.setProperty('--mouse-y', `${y}px`);
      el.setAttribute('data-mouse', '');
      aim.x = (y / box.height - 0.5) * -22;
      aim.y = (x / box.width - 0.5) * 34;
      frame ||= requestAnimationFrame(follow);
    };
    const onLeave = () => el.removeAttribute('data-mouse');
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [wall]);

  return (
    <>
      <div className="hero__wall common-only" aria-hidden="true">
        {team.map(({ id }) => (
          <div key={id} className={`hero__light hero__light--${id}`} hidden={off === id}>
            <div className="hero__object">
              <Triangle />
            </div>
            <svg className="hero__mouse" viewBox="0 0 12 20">
              <path d="M0 0v17l3.9-3.6 2.5 6 2.6-1.1-2.5-5.9H12Z" />
            </svg>
          </div>
        ))}
      </div>
      <div className="hero__front common-only" aria-hidden="true">
        <div className="hero__object">
          <Triangle code />
        </div>
      </div>

      {children}

      <div className="hero__lamps common-only" role="group" aria-label="Our three lights">
        {team.map((person) => (
          <Lamp key={person.id} person={person} on={off !== person.id} onToggle={onToggle} wall={wall} />
        ))}
      </div>
      <p className="hero__hint common-only">{styles.common.hero.hint}</p>
    </>
  );
}
