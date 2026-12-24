import { useState } from 'react';
import Panel from '../Panel/Panel.jsx';
import Front from './Front.jsx';

const KINDS = { screen: 'screen', link: 'connection', service: 'service', guard: 'lock', data: 'data' };

/** "Firestore keeps them", but "Docker, the box it all runs in" and "Row-level security, so everybody …" */
function sentence({ name, does }) {
  if (/^(a|the) /.test(does)) return `${name}, ${does}.`;
  if (/^everybody /.test(does)) return `${name}, so ${does}.`;
  return `${name} ${does}.`;
}
const count = (step, layers) => `Step ${step + 1} of ${layers.length}:`;

/** The longest text the status line can show. It keeps that much room, so the page never moves. */
const longest = (places) =>
  places
    .flatMap(({ layers }) => layers.map((layer, step) => `${count(step, layers)} ${sentence(layer)}`))
    .reduce((long, text) => (text.length > long.length ? text : long));

const Arrow = ({ sign, children }) => (
  <>
    <span aria-hidden="true">{sign}</span>
    {children}
  </>
);

/** The layers behind one place, from the screen down. The yellow line is where the program stands. */
function Layers({ place, step, press, away }) {
  const reached = (depth) => {
    if (depth === step) return 'here';
    return depth < step ? 'before' : 'ahead';
  };
  return (
    <div className="debugger__layers" data-away={away || undefined}>
      <p className="debugger__place">Behind “{place.see}”</p>
      <ol>
        {place.layers.map(({ kind, name, does }, depth) => (
          <li
            key={depth === step ? `${name} ${press}` : name} // new on every press, so the line flashes
            style={{ '--depth': depth }}
            data-reached={away ? undefined : reached(depth)}
            aria-current={!away && depth === step ? 'step' : undefined}
          >
            <strong>{name}</strong>
            <small>{KINDS[kind]}</small>
            <span>{does}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Pick a part of the product, then go through what is behind it, one layer at a time. */
export default function Debugger({ project, system }) {
  const { view, cuts: places } = system;
  const [{ place, step, press }, setPosition] = useState({ place: 0, step: 0, press: 0 });
  const { layers } = places[place];
  const atTheEnd = step === layers.length - 1;
  const goTo = (next) => setPosition({ place, step: next, press: press + 1 });

  return (
    <div className="debugger">
      <Front
        project={project}
        view={view}
        places={places}
        picked={place}
        press={press}
        onPick={(next) => setPosition({ place: next, step: 0, press: press + 1 })}
      />

      <Panel name="Call stack" className="debugger__stack">
        {/* What Vim, an old editor, shows where a file has no more lines */}
        <span className="debugger__rest" aria-hidden="true">
          {'~\n'.repeat(40)}
        </span>
        {places.map((each, index) => (
          <Layers key={each.see} place={each} step={step} press={press} away={index !== place} />
        ))}
      </Panel>

      <Panel name="Paused" className="debugger__keys">
        <p role="status" data-longest={longest(places)}>
          <span>
            <strong>{count(step, layers)}</strong> {sentence(layers[step])}
          </span>
        </p>
        <div>
          <button type="button" className="btn" onClick={() => goTo(atTheEnd ? 0 : step + 1)}>
            {atTheEnd ? 'Start again' : <Arrow sign="↓">Step into</Arrow>}
          </button>
          <button
            type="button"
            className="btn btn--plain"
            aria-disabled={step === 0}
            onClick={() => goTo(Math.max(0, step - 1))}
          >
            <Arrow sign="↑">Step out</Arrow>
          </button>
        </div>
      </Panel>
    </div>
  );
}
