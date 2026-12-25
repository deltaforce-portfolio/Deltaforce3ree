import { useEffect, useRef, useState } from 'react';
import BinaryPortrait from '../BinaryPortrait/BinaryPortrait.jsx';
import memberArt from '../../data/memberArt.json';
import { players, team } from '../../data/content.js';
import useSeen from '../../hooks/useSeen.js';
import { useStyle } from '../../styles/style.js';
import { isRealUrl, newTabProps } from '../../utils/links.js';
import { prefersReducedMotion } from '../../utils/motion.js';
import { otherCrossing } from './circles.js';
import './Team.css';

/*
 * Each of us is the middle of a circle, and the three circles always cross at the visitor. Two circles
 * cross in two places, so it takes a third to settle where somebody is: that is how three phone masts
 * find a phone. Switching one of us off (see Lights.jsx) takes that circle away and leaves two answers.
 */
const COLORS = ['red', 'green', 'blue'];

/** The character-art portrait, with a button that swaps in the photo it was made from. */
function Portrait({ person: { name, image, imageAlt, photo, photoAlt } }) {
  const [showPhoto, setShowPhoto] = useState(false);
  const [requested, setRequested] = useState(false); // the photo is only downloaded once asked for

  return (
    <div className="portrait">
      <BinaryPortrait
        cols={memberArt.cols}
        rows={memberArt.rows}
        cells={memberArt.members[name.toLowerCase()]}
        label={imageAlt}
      />
      <noscript>
        <img src={image} alt={imageAlt} width="800" height="1000" />
      </noscript>
      {requested && (
        <img
          src={photo}
          alt={photoAlt}
          width="800"
          height="1000"
          decoding="async"
          className={`portrait__photo${showPhoto ? ' is-visible' : ''}`}
          aria-hidden={!showPhoto}
        />
      )}
      <button
        type="button"
        onClick={() => {
          setRequested(true);
          setShowPhoto((v) => !v);
        }}
      >
        {showPhoto ? 'View art' : 'View photo'}
        <span className="sr-only"> of {name}</span>
      </button>
    </div>
  );
}

function Person({ person, picked, on, onToggle }) {
  const { words } = useStyle();
  const { id, name, role, intro, skills, facts = [], socials } = person;
  const links = [
    ['portfolio', 'Portfolio'],
    ['github', 'GitHub'],
    ['linkedin', 'LinkedIn'],
  ].filter(([key]) => isRealUrl(socials[key]));

  return (
    <article className={`person person--${id}`} aria-labelledby={`${id}-name`}>
      <div className="person__card">
        {picked && <p className="person__picked">Your player</p>}
        {/* The middle of this person's circle */}
        <i className="person__centre" aria-hidden="true" />
        <Portrait person={person} />
        <div className="person__name">
          <h3 id={`${id}-name`}>{name}</h3>
          <button
            type="button"
            className="bulb"
            aria-pressed={on}
            title={on ? words.hero.away : words.hero.back(name)}
            onClick={() => onToggle(id)}
          >
            <span className="sr-only">
              {name}&apos;s {words.hero.part}
            </span>
          </button>
        </div>
      </div>
      <div className="person__info">
        <div>
          <p className="person__role">{role}</p>
          <p>{intro}</p>
        </div>
        <div>
          <p className="person__skills">
            <span className="sr-only">Works with </span>
            {skills.join(', ')}
          </p>
          {facts.length > 0 && (
            <dl>
              {facts.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <ul className="person__links">
          {links.map(([key, label]) => (
            <li key={key}>
              <a href={socials[key]} {...newTabProps} className="link">
                {label}
                <span className="sr-only">
                  {' '}
                  of {name} (opens in a new tab)
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export default function Team({ off, onToggle }) {
  const { style, words } = useStyle();
  const section = useRef(null);
  const stage = useRef(null);
  const head = useRef(null);
  const stop = useRef(null); // the headline's full stop, where the circles cross until the visitor moves
  const seen = useSeen(stage); // all of it, for whoever reloads the page further down
  const state = useRef({ off, seen });
  const wake = useRef(() => {});

  useEffect(() => {
    state.current = { off, seen };
    wake.current();
  }, [off, seen]);

  useEffect(() => {
    const el = section.current;
    const canvas = el.querySelector('.team__circles');
    const ctx = canvas.getContext('2d');
    const [you, other] = el.querySelectorAll('.team__you');
    const distances = el.querySelectorAll('.team__distance');
    const sources = [...el.querySelectorAll('.person__centre')];
    const texts = [...el.querySelectorAll('.team__head, .person__info > *')];
    const css = getComputedStyle(el);
    const colors = COLORS.map((name) => css.getPropertyValue(`--color-${name}`));
    const light = Number(css.getPropertyValue('--circle-light'));
    const still = prefersReducedMotion();
    const touch = window.matchMedia('(hover: none)').matches;

    const at = { x: 0, y: 0 }; // where the circles cross now
    const goal = { x: 0, y: 0 }; // where they are heading
    const home = { x: 0, y: 0 }; // the full stop
    const reach = team.map(() => 0); // how far each circle has grown, 0 to 1
    let centres = [];
    let taken = []; // the boxes of all text, where a marker would be in the way
    let size = { width: 0, height: 0 };
    let line = 0;
    let margin = 0; // the empty strip beside the page's content
    let pointer = null; // in the window, so scrolling moves the visitor over the page
    let placed = false;
    let near = false;
    let frame = 0;
    let last = 0;

    const place = (marker, { x, y }) => {
      marker.style.transform = `translate(${x}px, ${y}px)`;
      const covers = ({ left, top, right, bottom }) => x > left && x < right && y > top && y < bottom;
      marker.toggleAttribute('data-hidden', taken.some(covers));
    };

    const draw = () => {
      ctx.clearRect(0, 0, size.width, size.height);
      ctx.globalCompositeOperation = 'lighter'; // adds the colours up, as light does
      ctx.lineWidth = line;
      centres.forEach((centre, i) => {
        const distance = Math.hypot(at.x - centre.x, at.y - centre.y);
        distances[i].textContent = Math.round(distance);
        if (!reach[i]) return;
        ctx.beginPath();
        ctx.arc(centre.x, centre.y, distance * (1 - (1 - reach[i]) ** 3), 0, 2 * Math.PI);
        ctx.globalAlpha = light;
        ctx.fillStyle = colors[i];
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = colors[i];
        ctx.stroke();
      });
      place(you, at);
      const missing = team.findIndex((m) => m.id === state.current.off);
      if (missing < 0) return;
      const [a, b] = centres.filter((_, i) => i !== missing);
      place(other, otherCrossing(at, a, b));
    };

    const step = (now) => {
      const passed = still ? Infinity : Math.max(0, now - last);
      last = now;
      const follow = 1 - Math.exp(-passed / 90);
      at.x += (goal.x - at.x) * follow;
      at.y += (goal.y - at.y) * follow;
      let moving = Math.hypot(goal.x - at.x, goal.y - at.y) > 0.2;
      if (!moving) Object.assign(at, goal);
      team.forEach(({ id }, i) => {
        const full = state.current.seen && state.current.off !== id ? 1 : 0;
        const grow = passed / 900; // all three arrive at the same moment
        reach[i] = full ? Math.min(1, reach[i] + grow) : Math.max(0, reach[i] - grow);
        if (reach[i] !== full) moving = true;
      });
      draw();
      frame = moving && near ? requestAnimationFrame(step) : 0;
    };
    const start = () => {
      if (frame || !near) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    wake.current = start;

    /** The visitor is at the cursor. Touch screens have none, so there it runs down the margin as they read. */
    const aim = () => {
      const box = el.getBoundingClientRect();
      let next = home;
      if (pointer) next = { x: pointer.x - box.left, y: pointer.y - box.top };
      else if (touch) {
        const y = window.innerHeight * 0.55 - box.top;
        if (y > home.y) next = { x: box.width - margin / 2, y: Math.min(y, box.height) };
      }
      el.toggleAttribute('data-moved', next !== home);
      if (next.x === goal.x && next.y === goal.y) return;
      Object.assign(goal, next);
      start();
    };

    const measure = () => {
      const box = el.getBoundingClientRect();
      const middle = (node) => {
        const r = node.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      };
      size = box;
      centres = sources.map(middle);
      Object.assign(home, middle(stop.current));
      line = parseFloat(getComputedStyle(canvas).outlineOffset);
      margin = box.right - el.querySelector('.team__stage').getBoundingClientRect().right;
      // How far a marker with its label reaches to the right and down, and to the left and up
      const half = other.offsetWidth / 2;
      const width = other.scrollWidth - half;
      const height = other.scrollHeight - half;
      taken = texts.map((node) => {
        const r = node.getBoundingClientRect();
        return {
          left: r.left - box.left - width,
          top: r.top - box.top - height,
          right: r.right - box.left + half,
          bottom: r.bottom - box.top + half,
        };
      });
      // The section is tall on phones: a little less sharp there, and much less to draw
      const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(5e6 / (box.width * box.height)));
      canvas.width = Math.round(box.width * scale);
      canvas.height = Math.round(box.height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      aim();
      if (!placed) Object.assign(at, goal);
      placed = true;
      draw();
    };

    const resizing = new ResizeObserver(measure);
    resizing.observe(el);
    resizing.observe(head.current);
    document.fonts.addEventListener('loadingdone', measure); // moves the full stop, often without a change of size
    const nearby = new IntersectionObserver((entries) => {
      near = entries.at(-1).isIntersecting;
      start();
    });
    nearby.observe(el);

    const onMove = (e) => {
      pointer = { x: e.clientX, y: e.clientY };
      aim();
    };
    const onLeave = () => {
      pointer = null;
      aim();
    };
    const onScroll = () => near && aim();
    if (!still) window.addEventListener('scroll', onScroll, { passive: true });
    if (!still && !touch) {
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
    }
    return () => {
      cancelAnimationFrame(frame);
      wake.current = () => {};
      resizing.disconnect();
      nearby.disconnect();
      document.fonts.removeEventListener('loadingdone', measure);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, [style]); // every style has its own colours

  const missing = team.find((m) => m.id === off);
  const [red, green, blue] = team.map(({ id }) => (
    <b key={id} className={`team__distance team__distance--${id}`} />
  ));

  return (
    <section ref={section} id="team" aria-labelledby="team-title" className="section team" data-off={off}>
      <canvas className="team__circles" aria-hidden="true" />
      {/* Before the cards, so a marker passes behind the portraits */}
      <span className="team__you" aria-hidden="true">
        <b>{off ? 'You?' : 'You'}</b>
      </span>
      <span className="team__you team__you--other" aria-hidden="true">
        <b>You?</b>
      </span>

      <div ref={stage} className="wrap team__stage">
        <div ref={head} className="team__head">
          <h2 id="team-title" className="title">
            Three circles cross at one point: you
            <span ref={stop} className="team__stop" aria-hidden="true" />
          </h2>
          <div className="lead">
            <p className="sr-only">A circle runs from each of us to you. Only one spot on the page fits all three.</p>
            <p aria-hidden="true">
              You are {red} pixels from {team[0].name}, {green} from {team[1].name} and {blue} from {team[2].name}. Only
              one spot fits all three.
            </p>
            {/* Both messages share one spot, so switching a lamp never moves the page */}
            <p className="team__lamps" data-off={off}>
              <span>{words.team}</span>
              <span>Without {missing?.name ?? team[0].name}, two spots fit. It takes three to be sure.</span>
            </p>
          </div>
        </div>

        {team.map((person) => (
          <Person
            key={person.id}
            person={person}
            picked={players.some(({ id, style: own }) => id === person.id && own === style)}
            on={off !== person.id}
            onToggle={onToggle}
          />
        ))}
      </div>
    </section>
  );
}
