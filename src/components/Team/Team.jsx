import { useState } from 'react';
import BinaryPortrait from '../BinaryPortrait/BinaryPortrait.jsx';
import memberArt from '../../data/memberArt.json';
import { team } from '../../data/content.js';
import { isRealUrl, newTabProps } from '../../utils/links.js';
import './Team.css';

/*
 * Up close, a white pixel on a screen is three strips of light: red, green and blue. This section is
 * one pixel, with one of us on each strip. The visitor asks a question and all three answer at once.
 */
const QUESTIONS = [
  {
    ask: 'What do you do?',
    answer: ({ role, intro, facts = [] }) => (
      <>
        <p className="answer__lead">{role}</p>
        <p>{intro}</p>
        {facts.length > 0 && (
          <dl>
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </>
    ),
  },
  {
    ask: 'What do you work with?',
    answer: ({ skills }) => (
      <ul className="answer__skills">
        {skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
    ),
  },
  {
    ask: 'Where can I see more?',
    answer: ({ name, socials }) => (
      <ul className="answer__links">
        {[['portfolio', 'Portfolio'], ['github', 'GitHub'], ['linkedin', 'LinkedIn']]
          .filter(([key]) => isRealUrl(socials[key]))
          .map(([key, label]) => (
            <li key={key}>
              <a href={socials[key]} {...newTabProps} className="link">
                {label}
                <span className="sr-only">
                  {' '}
                  of {name} (opens in a new tab)
                </span>
              </a>
            </li>
          ))}
      </ul>
    ),
  },
];

/** The character-art portrait, with a button that swaps in the photo it was made from. */
function Portrait({ person: { name, image, imageAlt, photo, photoAlt } }) {
  const [showPhoto, setShowPhoto] = useState(false);
  const [requested, setRequested] = useState(false); // the photo is only downloaded once asked for

  return (
    <div className="portrait">
      <BinaryPortrait
        cols={memberArt.cols}
        rows={memberArt.rows}
        cells={memberArt.members[name.toLowerCase()]}
        label={imageAlt}
      />
      <noscript>
        <img src={image} alt={imageAlt} width="800" height="1000" />
      </noscript>
      {requested && (
        <img
          src={photo}
          alt={photoAlt}
          width="800"
          height="1000"
          decoding="async"
          className={`portrait__photo${showPhoto ? ' is-visible' : ''}`}
          aria-hidden={!showPhoto}
        />
      )}
      <button
        type="button"
        onClick={() => {
          setRequested(true);
          setShowPhoto((v) => !v);
        }}
      >
        {showPhoto ? 'View art' : 'View photo'}
        <span className="sr-only"> of {name}</span>
      </button>
    </div>
  );
}

export default function Team() {
  const [asked, setAsked] = useState(0);

  return (
    <section id="team" aria-labelledby="team-title" className="section team">
      <div className="wrap team__head">
        <h2 id="team-title" className="title">
          Zoom in on white and you find three lights. Ours have names.
        </h2>
        <p className="lead">This is one white pixel, as your screen makes it. Ask all three of us the same question.</p>
      </div>

      <div className="team__ask" role="group" aria-label="Ask all three of us">
        <div className="wrap">
          {QUESTIONS.map(({ ask }, i) => (
            <button key={ask} type="button" aria-pressed={i === asked} onClick={() => setAsked(i)}>
              {ask}
            </button>
          ))}
        </div>
      </div>

      <div className="wrap pixel">
        {team.map((person) => (
          <article key={person.id} className={`strip strip--${person.id}`} aria-labelledby={`${person.id}-name`}>
            <Portrait person={person} />
            <h3 id={`${person.id}-name`}>{person.name}</h3>
            {/* The answers share one spot, so asking something else never moves the page */}
            <div className="strip__answers">
              {QUESTIONS.map(({ ask, answer }, i) => (
                <div key={ask} className={`answer${i === asked ? ' is-active' : ''}`}>
                  {answer(person)}
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
