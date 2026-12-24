import { useState } from 'react';
import Choice from '../Choice/Choice.jsx';
import Panel from '../Panel/Panel.jsx';
import Section from '../Section/Section.jsx';
import { promises, team } from '../../data/content.js';
import './Promises.css';

const VIEWS = [
  { value: 'before', label: 'Before' },
  { value: 'changes', label: 'Changes' },
  { value: 'after', label: 'After' },
];
const nameOf = (id) => team.find((person) => person.id === id).name;

/** What clients are usually told, and what we put in its place, the way programmers look at a change: as a diff. */
export default function Promises() {
  const [view, setView] = useState('changes');

  return (
    <Section id="promises">
      <div className="wrap">
        <div className="promises__head">
          <h2 id="promises-title" className="title">
            The usual promises, corrected.
          </h2>
          <div>
            <p className="lead">
              You have heard the first version before. We took out what means nothing and put in what you can hold us to.
              Minus goes, plus stays.
            </p>
            <Choice legend="Which version" options={VIEWS} value={view} onChange={setView} />
          </div>
        </div>

        <Panel name="promises.diff" foot={`${promises.length} lines out, ${promises.length} in`} className="promises__diff">
          <ol data-view={view}>
            {promises.map(({ by, start, usual, ours }) => (
              <li key={start}>
                <p className="promises__usual">
                  <span>
                    <span className="sr-only">Usually: </span>
                    {start} <del>{usual}</del>
                  </span>
                </p>
                <p className="promises__ours">
                  <span>
                    <span className="sr-only">With us: </span>
                    {start} <ins>{ours}</ins>
                  </span>
                  <small className={`by--${by}`}>
                    <span className="sr-only">Corrected by </span>
                    {nameOf(by)}
                  </small>
                </p>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </Section>
  );
}
