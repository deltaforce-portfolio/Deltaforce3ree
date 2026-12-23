import { team } from '../../data/content.js';
import './CodeCard.css';

// Tiny "team object" — a developer-flavoured summary of the team.
const k = (t) => <span className="tok-keyword">{t}</span>;
const p = (t) => <span className="tok-prop">{t}</span>;
const s = (t) => <span className="tok-string">'{t}'</span>;

const list = (items) =>
  items.map((it, i) => (
    <span key={it}>
      {s(it)}
      {i < items.length - 1 && ', '}
    </span>
  ));

export default function CodeCard() {
  return (
    <figure className="code-card">
      <div className="code-card__bar">
        <figcaption className="code-card__file">team.js</figcaption>
        <span className="code-card__lang">JS</span>
      </div>
      <pre className="code-card__body" tabIndex={0} role="region" aria-label="team.js code sample">
        <code>
          {k('const')} deltaforce3ree = {'{'}
          {'\n  '}
          {p('members')}: [{list(team.map((m) => m.name))}],
          {'\n  '}
          {p('stack')}: [{list(['React', 'Next.js', 'Node.js', 'MongoDB'])}],
          {'\n  '}
          {p('values')}: [{list(['teamwork', 'innovation', 'learning'])}],
          {'\n  '}
          {p('openToCollaborate')}: {k('true')},
          {'\n'}
          {'}'};
        </code>
      </pre>
    </figure>
  );
}
