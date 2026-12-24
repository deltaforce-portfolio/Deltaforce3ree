import './File.css';

/**
 * A text file, open in an editor, with its name on the tab. Whatever has the class `ln` is a line of it and gets a
 * number. Long lines wrap, as they do in an editor.
 */
export default function File({ as: Tag = 'div', name, className = '', children, ...rest }) {
  return (
    <Tag className={`file ${className}`} {...rest}>
      <p className="file__name">{name}</p>
      <div className="file__text">{children}</div>
    </Tag>
  );
}

/** The first lines of our documents say what the document is, in a form that people and programs can read. */
export function Facts({ of }) {
  return (
    <>
      <p className="ln file__rule" aria-hidden="true">
        ---
      </p>
      <dl className="file__facts">
        {of.map(([label, value]) => (
          <div key={label} className="ln">
            <dt>{label}:</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="ln file__rule" aria-hidden="true">
        ---
      </p>
    </>
  );
}
