import { useEffect, useRef, useState } from 'react';
import Section from '../Section/Section.jsx';
import Signing, { Signed } from './Signing.jsx';
import { fingerprint } from './signature.js';
import { stages } from '../../data/content.js';
import { documents, fileOf } from '../../data/documents.js';
import './Process.css';

const find = (no) => documents.find((document) => document.no === no);

/**
 * A release pipeline: five stages with a gate behind each. In our own work such a gate waits until a person has
 * approved it. Here that person is the visitor. The signature never leaves the page.
 */
export default function Process({ signature, onSignature, onOpen }) {
  const [signed, setSigned] = useState([]); // for every stage so far: the signature and its fingerprint
  const list = useRef(null);
  const hadFocus = useRef(false);
  const now = signed.length;
  const finished = now === stages.length;

  // The button that was pressed is gone by now, so whoever uses the keyboard goes on at the next one
  useEffect(() => {
    if (hadFocus.current) list.current.querySelector('.signing button, .process__again').focus();
    hadFocus.current = false;
  }, [now]);

  const change = (next) => {
    hadFocus.current = list.current.contains(document.activeElement);
    setSigned(next);
  };
  const sign = async (drawn) => {
    const hash = await fingerprint(`${stages[now].sign}\n${new Date().toISOString()}\n${drawn}`);
    change((given) => (given.length === now ? [...given, { drawn, hash }] : given)); // a double click signs once
    onSignature(drawn);
  };

  return (
    <Section id="process">
      <div className="wrap" ref={list}>
        <div className="process__head">
          <h2 id="process-title" className="title">
            Nothing moves until you sign.
          </h2>
          <div>
            <p className="lead">
              Five stages, and a gate behind each. Only your name opens it. Try it: draw a signature, or press the
              button. It stays on your device.
            </p>
            <p role="status" className="process__status">
              {finished
                ? 'All five gates are open. You had the last word at every one of them.'
                : `${now ? `You signed ${stages[now - 1].sign}. ` : ''}Now waiting for you: ${stages[now].title.toLowerCase()}.`}
            </p>
          </div>
        </div>

        <ol className="process__line">
          {stages.map(({ title, text, documents: papers, sign: what }, i) => (
            <li key={title} className="process__stage" data-state={i < now ? 'done' : i === now ? 'now' : 'later'}>
              <p className="process__gate" aria-hidden="true">
                [<b>{i < now ? 'x' : ' '}</b>]
              </p>
              <h3>{title}</h3>
              <p className="process__text">{text}</p>
              <ul className="process__papers" aria-label="Documents">
                {papers.map((no) => (
                  <li key={no}>
                    <a href={`#document-${no}`} className="link" onClick={() => onOpen(no)}>
                      <span aria-hidden="true">{fileOf(find(no))}</span>
                      <span className="sr-only">{find(no).name}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="process__sign">
                <p>
                  You sign <b>{what}</b>
                </p>
                {i < now && (
                  <>
                    <Signed signature={signed[i].drawn} />
                    <p className="process__hash">
                      signed <b>{signed[i].hash}</b>
                    </p>
                  </>
                )}
                {i === now && <Signing signature={signature} what={what} onSign={sign} />}
              </div>
            </li>
          ))}
        </ol>
        <p className="process__note">
          {now > 0 && (
            <>
              Every signature gets a fingerprint, worked out from what was signed, when, and by whom. Change one letter
              and it no longer fits.{' '}
              <button type="button" className="link process__again" onClick={() => change([])}>
                Close the gates again
              </button>
            </>
          )}
        </p>
      </div>
    </Section>
  );
}
