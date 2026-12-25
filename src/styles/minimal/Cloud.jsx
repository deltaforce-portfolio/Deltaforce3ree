import { useEffect, useRef } from 'react';
import { team } from '../../data/content.js';
import { prefersReducedMotion } from '../../utils/motion.js';
import { useStyle } from '../style.js';
import { POINTS, SPACING } from './cloud.js';
import Nameplate from './Nameplate.jsx';
import './Cloud.css';

/*
 * The picture on the front page, printed in dots like every picture in a paper. Only these start as a loose cloud and
 * put themselves in order: every point joins the nearest of us, and together they are the
 * triangle. The cursor makes a mess of them, a click a bigger one, and they tidy themselves up again. With one of us
 * switched off a third of the points has nowhere to go.
 */
const STEP = 1000 / 60; // the points move in steps of a sixtieth of a second, however fast the screen is
const PULSE = { every: 5200, lasts: 1700 }; // once everything is in place a wave runs through it now and then
const TRIES = 30;
const HEIGHT = Math.sqrt(3) / 2; // of a triangle with sides of 1

/** The boxes of the words in the hero, so that no loose point ends up behind them */
const wordBoxes = (hero, { left, top }) =>
  [...hero.querySelectorAll('.nameplate, .hero__title span, .hero__lead, .hero__actions, .hero__hint')].map((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const box = range.getBoundingClientRect();
    return [box.left - left - 14, box.top - top - 10, box.right - left + 14, box.bottom - top + 10];
  });

export default function Cloud({ hero, off, onToggle, children }) {
  const { words } = useStyle();
  const canvas = useRef(null);
  const place = useRef(null); // as high as the triangle, which stands in the middle of it
  const count = useRef(null);
  const state = useRef({ off, lit: null });
  const wake = useRef(() => {});

  useEffect(() => {
    state.current.off = off;
    wake.current();
  }, [off]);

  /** Whose points stand out, while their name is pointed at */
  const light = (id) => {
    state.current.lit = id;
    wake.current();
  };

  useEffect(() => {
    const el = hero.current;
    const ctx = canvas.current.getContext('2d');
    const still = prefersReducedMotion();
    const points = POINTS.map((point) => ({ ...point, vx: 0, vy: 0, wait: 0, at: null, home: null, loose: null }));
    let box = { width: 0, height: 0 };
    let side = 0;
    let colors = [];
    let pointer = null;
    let near = true;
    let frame = 0;
    let last = 0;
    let pulse = -Infinity;
    let timer = 0;
    let shown = '';

    const measure = () => {
      box = el.getBoundingClientRect();
      const triangle = place.current.getBoundingClientRect();
      const css = getComputedStyle(place.current);
      side = triangle.height / HEIGHT;
      const left = triangle.left - box.left + (triangle.width - side) / 2;
      colors = ['praveen', 'hemanth', 'navaneeth', 'loose'].map((name) => css.getPropertyValue(`--${name}-points`));
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.current.width = Math.round(box.width * scale);
      canvas.current.height = Math.round(box.height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const taken = wordBoxes(el, box);
      const inWords = ([x, y]) => taken.some(([left, top, right, bottom]) => x > left && x < right && y > top && y < bottom);
      points.forEach((point) => {
        point.home = [left + point.x * side, triangle.top - box.top + point.y * side];
        for (let i = 0; i < TRIES; i++) {
          point.loose = [Math.random() * box.width, Math.random() * box.height];
          if (!inWords(point.loose)) break;
        }
        const arriving = !point.at && !still;
        if (arriving) point.wait = 350 + 700 * point.far + 250 * Math.random();
        if (arriving) point.at = [...point.loose];
        else if (still || !point.at) point.at = [...point.home];
      });
      wake.current();
    };

    const isLoose = (point) => point.wait > 0 || team[point.owner].id === state.current.off;

    /** Moves everything on by one step. Returns whether anything is still under way. */
    const move = () => {
      let busy = false;
      const reach = side * 0.2;
      points.forEach((point) => {
        if (point.wait > 0) {
          point.wait -= STEP;
          busy = true;
        }
        const [x, y] = isLoose(point) ? point.loose : point.home;
        const { vx, vy } = point;
        point.vx = (point.vx + (x - point.at[0]) * 0.022) * 0.83;
        point.vy = (point.vy + (y - point.at[1]) * 0.022) * 0.83;
        if (pointer) {
          const [dx, dy] = [point.at[0] - pointer[0], point.at[1] - pointer[1]];
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < reach) {
            const push = (3.4 * (1 - distance / reach)) / distance;
            point.vx += dx * push;
            point.vy += dy * push;
          }
        }
        point.at[0] += point.vx;
        point.at[1] += point.vy;
        // They all swing in time, so for a moment all of them stand still half way. Then something still pulls at them.
        const speed = Math.abs(point.vx) + Math.abs(point.vy);
        const pull = Math.abs(point.vx - vx) + Math.abs(point.vy - vy);
        if (speed + pull > 0.02) busy = true;
      });
      return busy;
    };

    const draw = (now) => {
      const { off: gone, lit: pointed } = state.current;
      const lit = pointed === gone ? null : pointed; // whoever is switched off has nothing to show
      const spacing = side * SPACING;
      const front = ((now - pulse) / PULSE.lasts) * 1.5 - 0.2; // how far the wave has come, from the middle to the corners
      const shapes = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      let lost = 0;
      points.forEach((point) => {
        const [x, y] = point.at;
        const loose = isLoose(point);
        if (loose || Math.hypot(x - point.home[0], y - point.home[1]) > spacing / 2) lost++;
        const wave = Math.exp(-(((1 - point.far - front) / 0.13) ** 2));
        // Largest at our own corners, so that three gradients meet in the middle
        const size = loose ? 0.21 : 0.45 - 0.25 * point.far + 0.16 * wave;
        const shape = shapes[loose ? 3 : point.owner];
        shape.moveTo(x + spacing * size, y);
        shape.arc(x, y, spacing * size, 0, 2 * Math.PI);
      });
      ctx.clearRect(0, 0, box.width, box.height);
      shapes.forEach((shape, i) => {
        ctx.globalAlpha = lit && team[i]?.id !== lit ? 0.16 : 1;
        ctx.fillStyle = colors[i];
        ctx.fill(shape);
      });
      const text = lost.toLocaleString('en');
      if (text !== shown) count.current.textContent = shown = text;
    };

    const step = (now) => {
      let busy = !still; // until a step has shown that nothing moves: the first frame can be too early for one
      if (still) points.forEach((point) => (point.at = isLoose(point) ? point.loose : point.home));
      else {
        last = Math.max(last, now - 4 * STEP); // after a pause it goes on where it was
        for (; last < now; last += STEP) busy = move();
      }
      draw(now);
      if (!busy && !still && now - pulse > PULSE.lasts) {
        clearTimeout(timer);
        timer = setTimeout(() => {
          pulse = performance.now();
          wake.current();
        }, PULSE.every - PULSE.lasts);
      }
      frame = near && !still && (busy || now - pulse < PULSE.lasts) ? requestAnimationFrame(step) : 0;
    };
    wake.current = () => {
      if (frame || !near) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    const find = (e) => [e.clientX - box.left, e.clientY - el.getBoundingClientRect().top];
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return; // a finger is only scrolling past
      pointer = find(e);
      wake.current();
    };
    const onLeave = () => {
      pointer = null;
    };
    const onClick = (e) => {
      if (e.target.closest('a, button')) return;
      const [cx, cy] = find(e);
      points.forEach((point) => {
        const [dx, dy] = [point.at[0] - cx, point.at[1] - cy];
        const distance = Math.hypot(dx, dy) || 1;
        const push = (side * 0.13 * Math.exp(-distance / (side * 0.4)) * (0.4 + Math.random())) / distance;
        point.vx += dx * push;
        point.vy += dy * push;
      });
      wake.current();
    };

    const resizing = new ResizeObserver(measure);
    resizing.observe(el);
    resizing.observe(place.current);
    document.fonts.addEventListener('loadingdone', measure);
    const nearby = new IntersectionObserver((entries) => {
      near = entries.at(-1).isIntersecting;
      wake.current();
    });
    nearby.observe(el);
    if (!still) {
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      el.addEventListener('click', onClick);
    }
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      wake.current = () => {};
      resizing.disconnect();
      nearby.disconnect();
      document.fonts.removeEventListener('loadingdone', measure);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('click', onClick);
    };
  }, [hero]);

  return (
    <>
      <canvas ref={canvas} className="cloud__points" aria-hidden="true" />
      <Nameplate />
      {children}
      <div ref={place} className="hero__lamps cloud" role="group" aria-label="Our three groups of points">
        {team.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            className={`lamp lamp--${id}`}
            aria-label={`${name}'s points`}
            aria-pressed={off !== id}
            onClick={() => onToggle(id)}
            onPointerEnter={() => light(id)}
            onPointerLeave={() => light(null)}
            onFocus={(e) => e.target.matches(':focus-visible') && light(id)}
            onBlur={() => light(null)}
          >
            <i aria-hidden="true" />
            <span className="lamp__name">{name}</span>
          </button>
        ))}
      </div>
      <div className="hero__hint">
        <p>{words.hero.hint}</p>
        <code className="cloud__count" aria-hidden="true">
          <b ref={count}>0</b> of {POINTS.length.toLocaleString('en')} out of place
        </code>
      </div>
    </>
  );
}
