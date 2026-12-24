import { team } from '../../data/content.js';
import { isRealUrl, newTabProps } from '../../utils/links.js';

const list = new Intl.ListFormat('en-GB');
const isStore = (url) => new URL(url).host === 'play.google.com';

/** "Praveen and Hemanth, at Diagonal Labs", with each name in the colour of its person. */
function Makers({ who, makers }) {
  const people = team.filter(({ id }) => makers.includes(id));
  const names = new RegExp(`(${people.map(({ name }) => name).join('|')})`);
  return who.split(names).map((words) => {
    const person = people.find(({ name }) => name === words);
    return person ? (
      <strong key={person.id} className={`by--${person.id}`}>
        {words}
      </strong>
    ) : (
      words
    );
  });
}

function Away({ to, children }) {
  return (
    <a className="link" href={to} {...newTabProps}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Who built it, for what, and what was our part. */
export default function Facts({ project }) {
  const { id, title, category, who, makers, what, part, tech, link, code } = project;
  return (
    <div className="project__facts">
      <div>
        <h3 id={`project-${id}`}>{title}</h3>
        <p className="project__category">{category}</p>
        <p className="project__what">{what}</p>
        <p className="project__links">
          {isRealUrl(link) && <Away to={link}>{isStore(link) ? 'On Google Play' : 'Visit the site'}</Away>}
          {isRealUrl(code) && <Away to={code}>See the code</Away>}
        </p>
      </div>
      <dl>
        <div>
          <dt>Built by</dt>
          <dd>
            <Makers who={who} makers={makers} />
          </dd>
        </div>
        <div>
          <dt>What we did</dt>
          <dd>{part}</dd>
        </div>
        <div>
          <dt>Made with</dt>
          <dd>{list.format(tech)}.</dd>
        </div>
      </dl>
    </div>
  );
}
