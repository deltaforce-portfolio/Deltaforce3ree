import SectionHeading from '../SectionHeading/SectionHeading.jsx';
import Reveal from '../Reveal/Reveal.jsx';
import { workflow } from '../../data/content.js';
import './Process.css';

export default function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="section">
      <div className="container-x">
        <SectionHeading index="05" eyebrow="How We Work" title="A simple, transparent process." id="process-title">
          Four clear steps keep every project focused — and keep you in the loop from start to finish.
        </SectionHeading>

        <ol className="process__steps">
          {workflow.map(({ title, text }, i) => (
            <Reveal as="li" key={title} delay={i * 80} className="process-step">
              <span className="process-step__number" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="process-step__title">{title}</h3>
              <p className="process-step__text">{text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
