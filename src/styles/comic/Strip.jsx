import { useImperativeHandle, useRef } from 'react';
import { useStyle } from '../style.js';
import { Build, Launch, Listen, Sketch } from './StripPictures.jsx';
import './Strip.css';

/** A picture for each step, and the place of its sound in words.sounds. */
const PANELS = [
  { name: 'listen', Picture: Listen, sound: 1 },
  { name: 'sketch', Picture: Sketch, sound: 0 },
  { name: 'build', Picture: Build, sound: 4 },
  { name: 'launch', Picture: Launch, sound: 5 },
];

/** Which panel is in the middle on phones. The strip stands still at each one and slides quickly to the next. */
const middle = (progress) => {
  const at = progress * (PANELS.length - 1);
  const t = Math.min(1, Math.max(0, ((at % 1) - 0.3) / 0.4));
  return Math.floor(at) + t * t * (3 - 2 * t);
};

/**
 * The four steps as a comic strip. The panel of the current step is alive, the ones before it are done, and the ones
 * after it are still a pencil sketch, light blue as in a real comic: that colour doesn't show up in print.
 */
export default function Strip({ step, ref }) {
  const strip = useRef(null);
  const { words } = useStyle();

  useImperativeHandle(ref, () => ({
    show(progress) {
      strip.current.style.setProperty('--at', middle(progress).toFixed(3));
    },
  }));

  return (
    <div ref={strip} className="strip" aria-hidden="true">
      {PANELS.map(({ name, Picture, sound }, i) => (
        <div
          key={name}
          className={`strip__panel strip__panel--${name}`}
          data-state={i < step ? 'done' : i === step ? 'now' : 'later'}
        >
          <svg viewBox="0 0 300 280">
            <Picture sound={words.sounds[sound]} />
            <path className="strip__guide" d="M0 0L300 280M300 0L0 280M150 0V280M0 140H300M62 140a88 88 0 1 0 176 0a88 88 0 1 0-176 0" />
          </svg>
        </div>
      ))}
    </div>
  );
}
