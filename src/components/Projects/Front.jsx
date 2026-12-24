import { useId } from 'react';
import Panel from '../Panel/Panel.jsx';
import { drawings } from './drawings.jsx';
import './Front.css';

/** What people see of a product, with four places to pick. Each drawing is the label of a radio button. */
export default function Front({ project, view, places, picked, press, onPick }) {
  const group = useId();
  return (
    <Panel name={project.title} foot="Pick a part" className="debugger__front">
      {view === 'browser' && (
        <p className="front__address" aria-hidden="true">
          <span>← →</span> {new URL(project.link).host}
        </p>
      )}
      <fieldset className={`front front--${view}`}>
        <legend className="sr-only">Pick a part of {project.title}</legend>
        {places.map(({ see }, index) => (
          <label key={see} className="front__place">
            <input type="radio" name={group} checked={index === picked} onChange={() => onPick(index)} />
            <span className="front__name">{see}</span>
            <span key={index === picked ? press : 'still'} className="front__drawing" aria-hidden="true">
              {drawings[see]}
            </span>
          </label>
        ))}
      </fieldset>
    </Panel>
  );
}
