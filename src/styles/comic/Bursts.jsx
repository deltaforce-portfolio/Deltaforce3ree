import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../utils/motion.js';
import { useStyle } from '../style.js';
import { star, toPath } from './star.js';
import './Bursts.css';

/** What a click sounds like: a small star with a word in it, right where it happened. */
const SHAPE = toPath(star(11, 0.7), 50);
const COLORS = ['yellow', 'pink', 'cyan'];

export default function Bursts() {
  const { sounds } = useStyle().words;
  const [burst, setBurst] = useState(null); // { n, word, x, y }

  useEffect(() => {
    let n = 0;
    let last = 0;
    const onClick = (e) => {
      if (e.detail === 0 || prefersReducedMotion()) return; // 0: it was the keyboard, or a script
      last = (last + 1 + Math.floor(Math.random() * (sounds.length - 1))) % sounds.length; // any but the last one
      n += 1;
      setBurst({ n, word: last, x: e.clientX, y: e.clientY });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [sounds]);

  if (!burst) return null;
  return (
    <div
      key={burst.n}
      className="burst"
      aria-hidden="true"
      style={{ '--x': `${burst.x}px`, '--y': `${burst.y}px`, '--c': `var(--color-${COLORS[burst.n % COLORS.length]})` }}
      onAnimationEnd={() => setBurst(null)}
    >
      <svg viewBox="-54 -54 108 108">
        <path d={SHAPE} />
      </svg>
      <span>{sounds[burst.word]}</span>
    </div>
  );
}
