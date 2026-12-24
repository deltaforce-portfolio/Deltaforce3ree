import { useId } from 'react';
import './Choice.css';

/**
 * Pick one of several. Radio buttons underneath, so arrow keys and screen readers work by themselves.
 * `options` is a list of { value, label }.
 */
export default function Choice({ legend, options, value, onChange, className = '' }) {
  const name = useId();
  return (
    <fieldset className={`choice ${className}`}>
      <legend className="sr-only">{legend}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
