import './Panel.css';

/** A frame with its name set into the top line, the way programs without windows draw one. `foot` sits in the bottom line. */
export default function Panel({ as: Tag = 'div', name, foot, className = '', children, ...rest }) {
  return (
    <Tag className={`panel ${className}`} {...rest}>
      {name && <p className="panel__name">{name}</p>}
      {children}
      {foot && <p className="panel__foot">{foot}</p>}
    </Tag>
  );
}
