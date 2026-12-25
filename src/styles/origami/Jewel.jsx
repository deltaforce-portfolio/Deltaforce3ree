import { useEffect, useRef } from 'react';
import { team } from '../../data/content.js';
import { easeInOut, prefersReducedMotion } from '../../utils/motion.js';
import { useStyle } from '../style.js';
import { arrange, PARTS, SHORT, SIDE } from './jewel.js';
import { add, matrix, pointAt, scale, spin, unit } from './paper.js';
import './Jewel.css';

/*
 * The origami hero: one folded sheet from each of us, locked into Toshie's jewel (jewel.js). It leans towards the cursor
 * and can be turned round. Take one sheet out and it falls apart, because every sheet holds the other two.
 */

/**
 * In the order of the jewel: left, bottom, right. Each with a line of code in the language that person would use. It runs
 * along the long edge, and `turn` keeps it from standing on its head.
 */
const SHEETS = [
  { id: 'praveen', turn: 135, code: [['def '], ['build', true], ['(idea): '], ['ship', true], ['(idea)']] },
  { id: 'navaneeth', turn: -45, code: [['.idea', true], [' { '], ['display', true], [': block; }']] },
  { id: 'hemanth', turn: 135, code: [['<'], ['App', true], [' builtFor={'], ['you', true], ['} />']] },
];
const DEGREE = Math.PI / 180;
const X = [1, 0, 0];
const Y = [0, 1, 0];
const Z = [0, 0, 1];
/** How it stands when nobody touches it: tipped a little, so all three lines of code can be read */
const REST = [X, Y, Z].map((a) => spin(spin(spin(a, Z, 3 * DEGREE), X, 7 * DEGREE), Y, -13 * DEGREE));

/** Folds, turns and draws the jewel. Nothing runs while nothing moves or while it is off the screen. */
function play(svg, hero, onPull) {
  const find = (name) => SHEETS.map(({ id }) => hero.querySelector(`.${name}--${id}`));
  const shadow = svg.querySelector('.jewel__shadow');
  const layer = svg.querySelector('.jewel__sheets');
  const facets = [...layer.children].sort((a, b) => a.dataset.piece - b.dataset.piece); // drawing changes their order
  const threads = [...svg.querySelectorAll('.jewel__thread')];
  const holes = find('lamp').map((tag) => tag.querySelector('.tag__hole'));
  const marks = find('landing');
  const still = prefersReducedMotion();

  const away = SHEETS.map(() => ({ at: still ? 0 : 2, speed: 0 })); // see arrange()
  let pulled = null; // whose sheet is out
  let turned = [X, Y, Z]; // how the visitor has turned it
  let whirl = null; // what is left of that turn after letting go
  let drag = null;
  const aim = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  let began = still ? -Infinity : null; // when the sheets came in
  let landings = [];
  let knots = []; // where the threads start, on the tags
  let radius = 1; // of the jewel, in pixels
  let stale = true;
  let near = false;
  let order = '';
  let frame = 0;
  let last = 0;

  /** Reads from the page where everything is; the style sheet decides that. */
  const measure = () => {
    const box = svg.getBoundingClientRect();
    const wall = hero.getBoundingClientRect();
    const zoom = SIDE / box.width;
    const place = (x, y) => ({ x: (x - box.left - box.width / 2) * zoom, y: (box.top + (box.height * 2) / 3 - y) * zoom });
    radius = box.width * 0.45;
    landings = marks.map((mark) => ({
      ...place(wall.left + mark.offsetLeft, wall.top + mark.offsetTop),
      angle: -parseFloat(getComputedStyle(mark).rotate) * DEGREE,
      size: (mark.offsetWidth * zoom) / SHORT,
    }));
    knots = holes.map((hole) => {
      const { left, top, width, height } = hole.getBoundingClientRect();
      return place(left + width / 2, top + height / 2);
    });
    stale = false;
  };

  const draw = () => {
    const view = REST.map((a) => {
      const own = add(add(scale(turned[0], a[0]), turned[1], a[1]), turned[2], a[2]);
      return spin(spin(own, X, lean.x), Y, lean.y);
    });
    const jewel = arrange(view, away.map(({ at }) => at), landings);
    jewel.pieces.forEach(({ at, back, light }, i) => {
      facets[i].setAttribute('transform', matrix(at));
      facets[i].toggleAttribute('data-back', back);
      facets[i].style.setProperty('--shine', `${(light * 100).toFixed(1)}%`);
    });
    if (order !== String(jewel.order)) {
      order = String(jewel.order);
      layer.append(...jewel.order.map((i) => facets[i]));
    }
    shadow.setAttribute('d', jewel.shadow);
    threads.forEach((thread, i) => {
      const [x, y] = pointAt(jewel.pieces[i * 4 + 1].at, [SHORT / 2, SHORT / 2]);
      const from = knots[i];
      const slack = Math.hypot(x - from.x, y - from.y) * 0.16;
      thread.setAttribute('d', `M${from.x} ${-from.y}Q${(x + from.x) / 2} ${slack - (y + from.y) / 2} ${x} ${-y}`);
    });
  };

  const step = (now) => {
    const passed = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (stale) measure();
    began ??= now;
    let moving = Boolean(drag);

    away.forEach((sheet, i) => {
      // They come in one after the other, from three sides, and fold up on the way
      const coming = (now - began - i * 130) / 1540;
      if (coming < 1) {
        sheet.at = 2 - 2 * easeInOut(Math.max(0, coming));
        moving = true;
        return;
      }
      const goal = SHEETS[i].id === pulled ? 1 : 0;
      if (still || (Math.abs(goal - sheet.at) < 0.001 && Math.abs(sheet.speed) < 0.01)) {
        Object.assign(sheet, { at: goal, speed: 0 });
        return;
      }
      sheet.speed += ((goal - sheet.at) * 52 - sheet.speed * 14) * passed;
      sheet.at += sheet.speed * passed;
      moving = true;
    });

    for (const axis of ['x', 'y']) {
      lean[axis] += (aim[axis] - lean[axis]) * (still ? 1 : 1 - Math.exp(-passed * 7));
      if (Math.abs(aim[axis] - lean[axis]) > 0.001) moving = true;
    }
    if (whirl) {
      turned = turned.map((a) => spin(a, whirl.axis, whirl.speed * passed));
      whirl.speed *= Math.exp(-passed * 2.6);
      if (whirl.speed < 0.05) whirl = null;
      moving = true;
    }
    draw();
    frame = moving && near ? requestAnimationFrame(step) : 0;
  };
  const wake = () => {
    if (frame || !near) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  const onMove = (e) => {
    if (drag) {
      const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
      const way = Math.hypot(dx, dy);
      if (!way) return;
      const axis = unit([dy, dx, 0]);
      const angle = way / radius;
      turned = turned.map((a) => spin(a, axis, angle));
      whirl = null;
      Object.assign(drag, { x: e.clientX, y: e.clientY, way: drag.way + way, axis, time: e.timeStamp });
      drag.speed = angle / Math.max(0.008, (e.timeStamp - drag.last) / 1000);
      drag.last = e.timeStamp;
    } else if (e.pointerType === 'mouse' && !still) {
      const box = hero.getBoundingClientRect();
      aim.x = ((e.clientY - box.top) / box.height - 0.5) * 0.34;
      aim.y = ((e.clientX - box.left) / box.width - 0.6) * 0.42;
    }
    wake();
  };
  const onDown = (e) => {
    if (e.button) return;
    svg.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, way: 0, last: e.timeStamp, sheet: e.target.closest('.facet')?.dataset.sheet };
    svg.toggleAttribute('data-held', true);
  };
  const onUp = (e) => {
    if (!drag) return;
    const { way, sheet, axis, speed, time } = drag;
    drag = null;
    svg.toggleAttribute('data-held', false);
    if (e.type === 'pointerup' && way < 6 && sheet) onPull(sheet);
    else if (!still && axis && e.timeStamp - time < 60) whirl = { axis, speed: Math.min(9, speed) };
    wake();
  };

  const relayout = new ResizeObserver(() => {
    stale = true; // measured in the next frame, when Hero.jsx has set --stage as well
    wake();
  });
  [hero, svg, hero.querySelector('.hero__text')].forEach((el) => relayout.observe(el));
  const watch = new IntersectionObserver((entries) => {
    near = entries.at(-1).isIntersecting;
    wake();
  });
  watch.observe(hero);
  hero.addEventListener('pointermove', onMove);
  svg.addEventListener('pointerdown', onDown);
  svg.addEventListener('pointerup', onUp);
  svg.addEventListener('pointercancel', onUp);

  return {
    pull(id) {
      pulled = id;
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      relayout.disconnect();
      watch.disconnect();
      hero.removeEventListener('pointermove', onMove);
      svg.removeEventListener('pointerdown', onDown);
      svg.removeEventListener('pointerup', onUp);
      svg.removeEventListener('pointercancel', onUp);
    },
  };
}

export default function Jewel({ hero, off, onToggle, children }) {
  const { words } = useStyle();
  const svg = useRef(null);
  const jewel = useRef(null);
  const toggle = useRef(onToggle);

  useEffect(() => {
    toggle.current = onToggle;
  }, [onToggle]);
  useEffect(() => {
    jewel.current = play(svg.current, hero.current, (id) => toggle.current(id));
    return () => jewel.current.stop();
  }, [hero]);
  useEffect(() => jewel.current.pull(off), [off]);

  return (
    <>
      <svg ref={svg} className="jewel" viewBox={`${-SIDE / 2} ${-SIDE / Math.sqrt(3)} ${SIDE} ${(SIDE * Math.sqrt(3)) / 2}`} aria-hidden="true">
        <path className="jewel__shadow" />
        {SHEETS.map(({ id }) => (
          <path key={id} className="jewel__thread" />
        ))}
        {/* The order in here changes while it turns, so whatever is nearer covers what is behind it */}
        <g className="jewel__sheets">
          {SHEETS.flatMap(({ id, turn, code }, i) =>
            PARTS.map(({ name, shape }, part) => (
              <g key={`${id}-${part}`} className={`facet facet--${id}`} data-sheet={id} data-piece={i * 4 + part}>
                <polygon points={shape.join(' ')} />
                <g className="facet__print">
                  <polygon points={shape.join(' ')} />
                  {name === 'upper' && (
                    <text transform={`translate(${SHORT / 2} ${SHORT / 2}) rotate(${turn}) scale(1 1.2)`} y={turn < 0 ? -24 : 58}>
                      {code.map(([text, strong]) => (
                        <tspan key={text} className={strong && 'facet__name'}>
                          {text}
                        </tspan>
                      ))}
                    </text>
                  )}
                </g>
              </g>
            )),
          )}
        </g>
      </svg>
      {/* Where a sheet lies once it has been pulled out */}
      {SHEETS.map(({ id }) => (
        <i key={id} className={`landing landing--${id}`} aria-hidden="true" />
      ))}

      {children}

      <div className="hero__lamps" role="group" aria-label="Our three sheets">
        {team.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            className={`lamp lamp--${id}`}
            aria-label={`${name}'s sheet`}
            aria-pressed={off !== id}
            onClick={() => onToggle(id)}
          >
            <span className="lamp__name">{name}</span>
            <span className="tag__hole" aria-hidden="true" />
          </button>
        ))}
      </div>
      <p className="hero__hint">{words.hero.hint}</p>
    </>
  );
}
