import { useEffect, useRef, useState } from 'react';
import { workflow } from '../../data/content.js';
import { scenes } from '../../styles/scenes.js';
import { useStyle } from '../../styles/style.js';
import { prefersReducedMotion } from '../../utils/motion.js';
import './Process.css';

/**
 * Four steps, and above them a drawing that the scroll position moves from the first to the last. Every style has
 * its own (scenes.js). It gets the current `step` and offers one function: show(progress), from 0 to 1.
 */
export default function Process() {
  const ride = useRef(null);
  const drawing = useRef(null);
  const list = useRef(null);
  const [step, setStep] = useState(0);
  const { style, words } = useStyle();
  const { Process: Drawing } = scenes[style];

  useEffect(() => {
    const still = prefersReducedMotion(); // then the page has simply arrived
    const columns = window.matchMedia('(width >= 60rem)');
    let frame = 0;

    const update = () => {
      frame = 0;
      const box = ride.current.getBoundingClientRect();
      const height = window.innerHeight;
      let progress;
      if (columns.matches) {
        // Rides while the drawing itself crosses the screen
        progress = (height * 0.85 - box.top - box.height / 2) / (height * 0.5);
      } else {
        // The drawing stays on screen, so follow the steps passing underneath it
        const steps = list.current.getBoundingClientRect();
        progress = (height * 0.72 - steps.top) / steps.height;
      }
      progress = still ? 1 : Math.min(1, Math.max(0, progress));
      drawing.current?.show(progress);
      setStep(Math.min(3, Math.floor(progress * 3 + 0.5)));
    };
    const queue = () => (frame ||= requestAnimationFrame(update));

    update();
    if (!still) window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [style]);

  return (
    <section id="process" aria-labelledby="process-title" className="section process">
      <div className="wrap process__head">
        <h2 id="process-title" className="title">
          {words.process.title}
        </h2>
        <p className="lead">{words.process.lead}</p>
      </div>

      <div className="wrap process__body">
        <div ref={ride} className="ride">
          <Drawing ref={drawing} step={step} />
        </div>

        <ol ref={list} className="process__steps">
          {workflow.map(({ title, text }, i) => (
            <li key={title} data-on={i === step || undefined}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
