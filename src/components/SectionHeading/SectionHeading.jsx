import Reveal from '../Reveal/Reveal.jsx';
import './SectionHeading.css';

/**
 * @param index   Section number, e.g. "01"
 * @param eyebrow Short section name shown in the label column
 * @param tone    'light' (default) or 'dark' for dark sections
 */
export default function SectionHeading({ index, eyebrow, title, children, id, tone = 'light' }) {
  return (
    <Reveal className={`section-heading ${tone === 'dark' ? 'section-heading--dark' : ''}`}>
      <p className="section-heading__label label">
        {index && <span className="section-heading__index">({index})</span>}
        <span>{eyebrow}</span>
      </p>
      <div className="section-heading__main">
        <h2 id={id} className="section-heading__title">
          {title}
        </h2>
        {children && <p className="section-heading__lead">{children}</p>}
      </div>
    </Reveal>
  );
}
