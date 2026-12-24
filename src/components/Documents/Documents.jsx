import File, { Facts } from '../File/File.jsx';
import Section from '../Section/Section.jsx';
import { site } from '../../data/content.js';
import { documents, edition, fileOf } from '../../data/documents.js';
import { newTabProps } from '../../utils/links.js';
import './Documents.css';

const Mark = ({ children }) => (
  <span className="documents__mark" aria-hidden="true">
    {children}{' '}
  </span>
);

/** The same document, as it was written for this website. */
function Sample({ sample: { intro, rows, steps, tests, link } }) {
  return (
    <>
      {intro && <p className="ln documents__intro">{intro}</p>}
      {rows && (
        <dl>
          {rows.map(([label, text]) => (
            <div key={label + text} className="ln documents__row">
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )}
      {steps && (
        <ol>
          {steps.map((step, i) => (
            <li key={step} className="ln documents__step">
              <Mark>{i + 1}.</Mark>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      )}
      {tests && (
        <ul>
          {tests.map(([number, text, proof]) => (
            <li key={number} className="ln documents__step">
              <Mark>[x]</Mark>
              <span>
                <b>{number}</b> {text}
                <span className="sr-only">. Passed.</span> <small>{proof}</small>
              </span>
            </li>
          ))}
        </ul>
      )}
      {link && (
        <p className="ln documents__link">
          <a href={site.repository + link[0]} {...newTabProps} className="link">
            {link[1]}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      )}
    </>
  );
}

/**
 * A folder, and next to it the file that is open. On small screens the file opens under its own line.
 * `open` is a document's number, or null.
 */
export default function Documents({ open, onOpen }) {
  const pick = (no) => {
    // With room for both there is always one open; under its own line it can be closed again
    const beside = window.matchMedia('(width >= 60rem)').matches;
    onOpen(no === open && !beside ? null : no);
  };

  return (
    <Section id="documents">
      <div className="wrap">
        <div className="documents__head">
          <h2 id="documents-title" className="title">
            Every product we build comes with twelve documents.
          </h2>
          <p className="lead">
            The paperwork large companies ask for, whatever the size of your project. Five files wait for your
            signature, the rest is there for the day you need it. Open one: the samples are real, they belong to the
            page you are looking at.
          </p>
        </div>

        <div className="documents__folder">
          <p className="documents__name" aria-hidden="true">
            docs/ <span>You</span>
          </p>
          {documents.map((document) => {
            const { no, name, stage, you, what, sample } = document;
            return (
              <div key={no} className="documents__item" data-open={no === open || undefined}>
                <h3 id={`document-${no}`} className="documents__entry">
                  <button type="button" aria-expanded={no === open} aria-controls={`file-${no}`} onClick={() => pick(no)}>
                    <span aria-hidden="true">{fileOf(document)}</span>
                    <span className="sr-only">{name}. You: </span>
                    <span>{you}</span>
                  </button>
                </h3>
                <div id={`file-${no}`} className="documents__open">
                  <File name={fileOf(document)}>
                    <Facts
                      of={[
                        ['stage', stage],
                        ['version', edition.version],
                        ['date', edition.date],
                        ['you', you.toLowerCase()],
                      ]}
                    />
                    <h4 className="ln documents__title">
                      <Mark>#</Mark>
                      {name}
                    </h4>
                    <p className="ln documents__what">{what}</p>
                    <Sample sample={sample} />
                  </File>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
