import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { skills } from '../../data/content.js';
import './TechMarquee.css';

/** Infinite scrolling strip of the team's stack. Duplicated once for a seamless loop. */
export default function TechMarquee() {
  const [paused, setPaused] = useState(false);
  const items = [...skills, ...skills];
  return (
    <div className={`marquee ${paused ? 'marquee--paused' : ''}`}>
      <p className="sr-only">Our stack: {skills.map((s) => s.name).join(', ')}</p>
      <ul className="marquee__track" aria-hidden="true">
        {items.map((s, i) => (
          <li key={i} className={`marquee__item ${i >= skills.length ? 'marquee__item--copy' : ''}`}>
            {s.name}
            <span className="marquee__sep" />
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="marquee__toggle"
        onClick={() => setPaused((v) => !v)}
        aria-label={paused ? 'Play scrolling tech list' : 'Pause scrolling tech list'}
      >
        {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
      </button>
    </div>
  );
}
