import { Plus } from 'lucide-react';
import SectionHeading from '../SectionHeading/SectionHeading.jsx';
import Reveal from '../Reveal/Reveal.jsx';
import { faqs } from '../../data/content.js';
import './Faq.css';

/** Native <details> elements: keyboard, screen-reader and find-in-page support, and no JavaScript. */
export default function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="section">
      <div className="container-x">
        <SectionHeading index="07" eyebrow="FAQ" title="Before you ask." id="faq-title">
          Quick answers to the things clients usually want to know first.
        </SectionHeading>

        <Reveal className="faq__list">
          {faqs.map(({ question, answer }) => (
            <details key={question} className="faq-item">
              <summary className="faq-item__question">
                <span className="faq-item__icon" aria-hidden="true">
                  <Plus size={18} strokeWidth={1.5} />
                </span>
                <h3>{question}</h3>
              </summary>
              <p className="faq-item__answer">{answer}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
