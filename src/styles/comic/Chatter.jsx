import { useEffect, useRef, useState } from 'react';
import { navLinks } from '../../data/content.js';
import { useStyle } from '../style.js';
import { say } from './said.js';
import './Chatter.css';

/*
 * The page can't keep quiet: it has one comment on every section, in a speech bubble at the lower left. It says each
 * of them only once, never for long and never on top of a button or a portrait. One click makes it stop for good.
 */
const QUIET = 'deltaforce3ree-quiet';
const SETTLE = 700; // ms the page has to keep still before it speaks
const READ = 6000; // ms until the bubble leaves by itself
const LEAVE = 180; // ms, the same as in Chatter.css
const STEP = 24; // px to the right, looking for a free place
const CORNER = 56; // px on the right that belong to the WhatsApp corner

const isQuiet = () => {
  try {
    return Boolean(sessionStorage.getItem(QUIET));
  } catch {
    return false; // Storage is switched off
  }
};

/** Phones held sideways have no room to spare. And while one of us is switched off, that corner says so. */
const mayTalk = () =>
  !window.matchMedia('(orientation: landscape) and (height < 32rem)').matches &&
  !document.querySelector('.lights-note p');

/** What the bubble never covers: whatever can be clicked, the portraits, other bubbles, and the count of its words. */
const TAKEN =
  'a, button, input, select, textarea, .binary-portrait, .hero__lead, .hero__hint, .footer__fact, .footer__legal p';
/** What it would rather not cover either, if there is another place */
const WORDS = 'h1, h2, h3, p, dt, dd, label, legend';
const PICTURES = '.frames, .piece, .billboard__face, .strip, .bridge, .paper';

/** The boxes of those that are on the screen now. */
const boxes = (selector) =>
  [...document.querySelectorAll(selector)]
    .filter((el) => !el.closest('.chatter, .whatsapp-button') && el.checkVisibility({ visibilityProperty: true }))
    .map((el) => el.getBoundingClientRect())
    .filter((box) => box.bottom > 0 && box.top < window.innerHeight);

const touches = (a, b) =>
  a.left < b.right + 8 && a.right > b.left - 8 && a.top < b.bottom + 8 && a.bottom > b.top - 8;

/** How much of any of these a place would cover, in square pixels. */
const covered = (place, list) =>
  list.reduce((sum, box) => {
    const width = Math.min(box.right, place.right) - Math.max(box.left, place.left);
    const height = Math.min(box.bottom, place.bottom) - Math.max(box.top, place.top);
    return sum + Math.max(0, width) * Math.max(0, height);
  }, 0);

/**
 * How far to the right of its corner the bubble is least in the way: { x, free }. Undefined if everywhere it would
 * touch something that it may never cover.
 */
function findPlace(corner) {
  const { left, right, top, bottom } = corner.getBoundingClientRect();
  const taken = boxes(TAKEN);
  const words = boxes(WORDS);
  const pictures = boxes(PICTURES);
  const steps = Math.max(0, Math.floor((window.innerWidth - CORNER - right) / STEP));
  return Array.from({ length: steps + 1 }, (_, i) => i * STEP)
    .map((x) => ({ x, place: { left: left + x, right: right + x, top, bottom } }))
    .filter(({ place }) => !taken.some((box) => touches(box, place)))
    .map(({ x, place }) => {
      const harm = 3 * covered(place, words) + covered(place, pictures);
      return { x, free: harm === 0, harm: harm + 10 * x }; // its own corner is best, other things being equal
    })
    .sort((a, b) => a.harm - b.harm)[0];
}

export default function Chatter() {
  const { words } = useStyle();
  const corner = useRef(null); // the reserved place
  const said = useRef(new Set());
  const leave = useRef(null); // set while the effect below is running
  const [quiet, setQuiet] = useState(isQuiet);
  const [comment, setComment] = useState(null); // { id, x, leaving }

  useEffect(() => {
    if (quiet) return undefined;
    let section = null; // the one in the middle of the screen
    let speaking = false;
    let patience = true; // the first time the page rests in a section, only a really free place is good enough
    let settle = 0;
    let end = 0;
    let frame = 0;

    leave.current = (after) => {
      clearTimeout(end);
      end = setTimeout(() => {
        speaking = false;
        setComment((now) => now && { ...now, leaving: true });
        end = setTimeout(() => setComment(null), LEAVE);
      }, after);
    };
    const speak = () => {
      const text = words.chatter[section];
      if (!text || said.current.has(section) || !mayTalk()) return;
      corner.current.dataset.next = text; // makes the reserved place as tall as this comment (Chatter.css)
      const place = findPlace(corner.current);
      const goodEnough = place && (place.free || !patience);
      patience = false;
      if (!goodEnough) return; // it tries again when the page has moved
      said.current.add(section);
      say(text);
      speaking = true;
      setComment({ id: section, x: place.x });
      leave.current(READ);
    };
    const wait = () => {
      clearTimeout(settle);
      settle = setTimeout(speak, SETTLE);
    };
    const look = () => {
      frame = 0;
      const bubble = corner.current.querySelector('.chatter__bubble')?.getBoundingClientRect();
      if (bubble && boxes(TAKEN).some((box) => touches(box, bubble))) leave.current(0);
    };
    const onScroll = () => {
      wait();
      if (speaking) frame ||= requestAnimationFrame(look);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const arrived = entries.findLast((entry) => entry.isIntersecting);
        if (arrived) {
          section = arrived.target.id || 'footer';
          patience = true;
        }
        wait();
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    [...navLinks.map(({ href }) => href), 'footer'].forEach((name) => {
      const el = document.querySelector(name);
      if (el) observer.observe(el); // a broken section is missing (see ErrorBoundary)
    });
    // The note about whoever is switched off comes and goes in the same corner
    const note = new MutationObserver(() => {
      if (mayTalk()) wait();
      else leave.current(0);
    });
    note.observe(document.querySelector('.lights-note'), { childList: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      clearTimeout(settle);
      clearTimeout(end);
      cancelAnimationFrame(frame);
      observer.disconnect();
      note.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [quiet, words]);

  const hush = (e) => {
    try {
      sessionStorage.setItem(QUIET, 'yes');
    } catch {
      // Then it is only until the page is loaded again
    }
    if (e.detail === 0) document.getElementById('main')?.focus({ preventScroll: true }); // the button is about to go
    setComment(null);
    setQuiet(true);
  };

  return (
    <div ref={corner} className="chatter">
      {comment && (
        <aside
          key={comment.id}
          className="chatter__bubble"
          aria-label="Comments"
          data-leaving={comment.leaving}
          style={{ left: comment.x }}
          // Whoever is still reading, or on the way to the button, gets the time for it
          onPointerEnter={() => leave.current(60_000)}
          onPointerLeave={() => leave.current(1500)}
          onFocus={() => leave.current(60_000)}
          onBlur={() => leave.current(1500)}
        >
          <p>{words.chatter[comment.id]}</p>
          <button type="button" onClick={hush}>
            Shh!<span className="sr-only"> Stop the comments</span>
          </button>
        </aside>
      )}
    </div>
  );
}
