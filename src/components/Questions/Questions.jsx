import { useState } from 'react';
import Section from '../Section/Section.jsx';
import { faqs, site } from '../../data/content.js';
import { emailUrl, whatsappUrl } from '../../utils/enquiry.js';
import './Questions.css';

/**
 * A list of issues, as programmers keep them: every question has a number and is open until it has been answered.
 * The last one is for the visitor. Wide screens show everything; on small ones an answer opens with a tap.
 */
export default function Questions() {
  const [open, setOpen] = useState(0);
  const [question, setQuestion] = useState('');
  const next = faqs.length + 1;

  const send = (event) => {
    event.preventDefault();
    const text = `Hi ${site.shortName}, question #${next} for your list:\n\n${question.trim()}`;
    if (event.nativeEvent.submitter?.value === 'email') window.location.assign(emailUrl(`Question #${next}`, text));
    else window.open(whatsappUrl(text), '_blank', 'noopener');
  };

  return (
    <Section id="questions">
      <div className="wrap">
        <div className="questions__head">
          <h2 id="questions-title" className="title">
            Asked, answered, closed.
          </h2>
          <p className="lead">
            Programmers keep questions as issues. Each one gets a number and stays open until somebody has answered it.
            These are closed. The next one is yours.
          </p>
        </div>

        <ol className="questions__list">
          {faqs.map(({ question: text, answer }, i) => (
            <li key={text} data-open={open === i || undefined}>
              <span className="questions__number" aria-hidden="true">
                #{i + 1}
              </span>
              <h3>
                <button
                  type="button"
                  aria-expanded={open === i}
                  aria-controls={`answer-${i}`}
                  onClick={() => setOpen((now) => (now === i ? null : i))}
                >
                  {text}
                </button>
                <span>{text}</span>
              </h3>
              <p id={`answer-${i}`} className="questions__answer">
                {answer}
              </p>
              <span className="questions__state">closed</span>
            </li>
          ))}
          <li className="questions__yours">
            <span className="questions__number" aria-hidden="true">
              #{next}
            </span>
            <h3>
              <label htmlFor="your-question">Your question</label>
            </h3>
            <form onSubmit={send}>
              <textarea
                id="your-question"
                name="question"
                rows={3}
                required
                maxLength={600}
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
              />
              <div>
                <button type="submit" value="whatsapp" className="btn">
                  Ask on WhatsApp
                </button>
                <button type="submit" value="email" className="btn btn--plain">
                  Ask by email
                </button>
              </div>
            </form>
            <span className="questions__state">open</span>
          </li>
        </ol>
      </div>
    </Section>
  );
}
