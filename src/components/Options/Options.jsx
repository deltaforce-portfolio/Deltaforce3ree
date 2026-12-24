import { useId, useRef, useState } from 'react';
import Panel from '../Panel/Panel.jsx';
import Section from '../Section/Section.jsx';
import useSeen from '../../hooks/useSeen.js';
import { options } from '../../data/content.js';
import Track from './Track.jsx';
import { tracks } from './tracks.js';
import './Options.css';

const ANSWERS = [
  ['forWhom', 'Good for'],
  ['first', 'First step'],
  ['price', 'Price'],
  ['papers', 'Paperwork'],
];

/** Every program is made of steps, decisions and loops. Each of our three ways to start is one of them. */
export default function Options({ onBrief }) {
  const group = useId();
  const area = useRef(null);
  const seen = useSeen(area);
  const [start, setStart] = useState({ id: options[0].id, times: 1 }); // what is chosen, and how often in a row
  const choose = (id) => setStart((last) => ({ id, times: id === last.id ? last.times + 1 : 1 }));

  return (
    <Section id="options">
      <div className="wrap">
        <div className="options__head">
          <h2 id="options-title" className="title">
            Three ways to start.
          </h2>
          <p className="lead">
            Every program ever written is made of three things: steps, decisions and loops. So is our work. Pick the one
            you need.
          </p>
        </div>

        <div className="options__grid">
          <fieldset className="options__tracks" ref={area}>
            <legend className="sr-only">How to start</legend>
            {options.map(({ id, title, marks }) => {
              const times = id === start.id ? start.times : 0;
              return (
                // The whole track is the label of its radio button
                <label key={id} className={`options__way options__way--${id}`} data-chosen={times > 0 || undefined}>
                  <input
                    type="radio"
                    name={group}
                    value={id}
                    checked={times > 0}
                    onChange={() => choose(id)}
                    // A click or the Enter key sends the cursor along the chosen one again
                    onClick={() => times > 0 && choose(id)}
                    onKeyDown={(event) => event.key === 'Enter' && choose(id)}
                  />
                  <span className="options__name">{title}</span>
                  <span className="sr-only">: {tracks[id].inWords(marks)}.</span>
                  <span className="options__comment" aria-hidden="true">
                    {tracks[id].comment}
                  </span>
                  <Track key={times} id={id} marks={marks} times={times} seen={seen} />
                </label>
              );
            })}
          </fieldset>

          <div className="options__answers">
            {options.map((option) => (
              <Panel
                key={option.id}
                as="article"
                name={option.title}
                foot={`./start.sh ${option.id}`}
                aria-label={option.title}
                data-chosen={option.id === start.id || undefined}
              >
                <dl>
                  {ANSWERS.map(([key, label]) => (
                    <div key={key}>
                      <dt>{label}</dt>
                      <dd>{option[key]}</dd>
                    </div>
                  ))}
                </dl>
                <a href="#contact" className="btn" onClick={() => onBrief({ message: option.message })}>
                  Start this way
                  <span className="sr-only">: {option.title.toLowerCase()}</span>
                </a>
              </Panel>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
