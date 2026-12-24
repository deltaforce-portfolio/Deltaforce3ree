import { useEffect, useRef, useState } from 'react';
import Panel from '../Panel/Panel.jsx';
import Section from '../Section/Section.jsx';
import Triangle from '../Triangle/Triangle.jsx';
import { handover } from '../../data/content.js';
import { asText, download } from './download.js';
import './Handover.css';

/** What the client holds at the end, as a list of files. One command changes the owner of all of them. */
function Folder() {
  const [given, setGiven] = useState(0); // how many files have changed hands
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const give = (n) => {
    clearTimeout(timer.current);
    setGiven(n);
    if (n && n < handover.length) timer.current = setTimeout(give, 260, n + 1);
  };
  const done = given === handover.length;

  return (
    <Panel name="your-project/" className="handover__folder">
      <p className="handover__columns" aria-hidden="true">
        <span>owner</span>
        <span>file</span>
      </p>
      <ul>
        {handover.map(({ file, title, text }, i) => (
          <li key={file} data-yours={i < given || undefined}>
            <b className="handover__owner">
              <span className="sr-only">Belongs to </span>
              {i < given ? 'you' : 'us'}
            </b>
            <div>
              <h3>
                <span className="sr-only">{title}</span>
                <span aria-hidden="true">{file}</span>
              </h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="handover__give">
        <button type="button" className="btn" onClick={() => give(done ? 0 : 1)}>
          {done ? 'Start over' : 'Hand it over'}
        </button>
        <p role="status">{done ? 'All of it is yours. That is how our projects end.' : 'chown -R you your-project/'}</p>
      </div>
    </Panel>
  );
}

/** As an example: the triangle from the top of the page, as the visitor left it, with every change on record. */
function Yours({ triangle: { points, changes, ours, restore } }) {
  const theirs = changes.filter(({ by }) => by === 'you').length;
  return (
    <figure className="handover__yours section--ink">
      <figcaption>
        <h3>For example, your triangle.</h3>
        <p>
          {theirs
            ? `It is the way you left it at the top of the page, with ${theirs === 1 ? 'your change' : `all ${theirs} of your changes`} on record.`
            : 'It is the way it stands at the top of the page. Pull a corner there, and the change turns up here.'}
        </p>
      </figcaption>
      <Triangle points={points} id="yours" />
      <ol start={0} tabIndex={changes.length > 6 ? 0 : undefined} aria-label="Changes">
        {changes.map(({ text, when, points: then }, n) => (
          <li key={n}>
            <span>{n}</span>
            <span>{text}</span>
            <span>{when}</span>
            {then !== points && (
              <button type="button" className="link" onClick={() => restore(n)}>
                Restore<span className="sr-only"> version {n}</span>
              </button>
            )}
          </li>
        ))}
      </ol>
      <div className="handover__take">
        <button type="button" className="btn" onClick={() => download('triangle.txt', asText(points, changes))}>
          Take it with you
        </button>
        {ours && (
          <a href="#home" className="link">
            Change it first
          </a>
        )}
      </div>
    </figure>
  );
}

export default function Handover({ triangle }) {
  return (
    <Section id="handover">
      <div className="wrap">
        <div className="handover__head">
          <h2 id="handover-title" className="title">
            You could replace us tomorrow.
          </h2>
          <p className="lead">
            That is what a good handover is for. At the end you hold everything we had, so staying with us is a choice
            and never a must.
          </p>
        </div>
        <div className="handover__grid">
          <Folder />
          <Yours triangle={triangle} />
        </div>
      </div>
    </Section>
  );
}
