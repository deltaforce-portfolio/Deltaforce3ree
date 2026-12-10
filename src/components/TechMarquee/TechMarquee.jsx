import { skills } from '../../data/content.js';
import './TechMarquee.css';

/** Infinite scrolling strip of the team's stack. Duplicated once for a seamless loop. */
export default function TechMarquee() {
  const items = [...skills, ...skills];
  return (
    <div className="marquee">
      <p className="sr-only">Our stack: {skills.map((s) => s.name).join(', ')}</p>
      <ul className="marquee__track" aria-hidden="true">
        {items.map((s, i) => (
          <li key={i} className="marquee__item">
            {s.name}
            <span className="marquee__sep" />
          </li>
        ))}
      </ul>
    </div>
  );
}
