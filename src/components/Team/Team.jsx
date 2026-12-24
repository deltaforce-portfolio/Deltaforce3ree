import { useState } from 'react';
import Choice from '../Choice/Choice.jsx';
import Panel from '../Panel/Panel.jsx';
import Portrait from '../Portrait/Portrait.jsx';
import Section from '../Section/Section.jsx';
import { signoff, team } from '../../data/content.js';
import { isRealUrl, newTabProps } from '../../utils/links.js';
import './Team.css';

/* The last lines of a change in Git name everybody who stands behind it, in this form */
const ROLES = ['Written-by', 'Checked-by', 'Approved-by'];
const PROFILES = [
  ['portfolio', 'Portfolio'],
  ['github', 'GitHub'],
  ['linkedin', 'LinkedIn'],
];

function Person({ person }) {
  const { id, name, role, intro, skills, facts = [], socials } = person;
  return (
    <article className={`person person--${id}`} aria-labelledby={`${id}-name`}>
      <Portrait person={person} />
      <div className="person__words">
        <h3 id={`${id}-name`} className={`by--${id}`}>
          {name}
        </h3>
        <p className="person__role">{role}</p>
        <p>{intro}</p>
        <dl>
          {[{ label: 'Works with', value: skills.join(', ') }, ...facts].map(({ label, value }) => (
            <div key={label}>
              <dt>{label.toLowerCase()}:</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <ul className="person__links">
          {PROFILES.filter(([key]) => isRealUrl(socials[key])).map(([key, label]) => (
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
      </div>
    </article>
  );
}

/** The three of us, and the rule every programming team should have: nobody approves their own work. */
export default function Team() {
  const [job, setJob] = useState(signoff[0].id);
  const { order } = signoff.find(({ id }) => id === job);

  return (
    <Section id="team">
      <div className="wrap">
        <div className="team__head">
          <h2 id="team-title" className="title">
            Nobody approves their own work.
          </h2>
          <p className="lead">
            One of us writes it, one checks it, one approves it. Who does what depends on the job. The names stay with
            it, so you always know whom to ask.
          </p>
        </div>

        <div className="team__people">
          {team.map((person) => (
            <Person key={person.id} person={person} />
          ))}
        </div>

        <Panel name="When the job is" className="team__job">
          <Choice
            legend="Kind of work"
            options={signoff.map(({ id, label }) => ({ value: id, label }))}
            value={job}
            onChange={setJob}
          />
          <dl aria-live="polite">
            {order.map((id, i) => (
              <div key={ROLES[i]}>
                <dt>{ROLES[i]}:</dt>
                <dd key={job} className={`by--${id}`} style={{ '--turn': i }}>
                  {team.find((person) => person.id === id).name}
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </Section>
  );
}
