import { eggs, useFound } from '../Eggs/eggs.js';
import Logo from '../Logo/Logo.jsx';
import { site, team } from '../../data/content.js';
import { history } from '../../data/documents.js';
import { isRealUrl, newTabProps } from '../../utils/links.js';
import './Footer.css';

const PROFILES = [
  ['portfolio', 'Portfolio'],
  ['github', 'GitHub'],
  ['linkedin', 'LinkedIn'],
];

/** Files whose name starts with a dot don't show up in a list. Here they are, with a hint for each. */
function Hidden() {
  const found = useFound();
  let words = 'Programmers hide something in almost everything they build. Open a line for a hint.';
  if (found.length) words = `You have found ${found.length} of them.`;
  if (found.length === eggs.length) words = 'You have found all of them. You look as closely as we do. We should talk.';
  return (
    <div id="hidden" className="footer__hidden">
      <h2>There are {eggs.length} hidden files on this page.</h2>
      <p role="status">{words}</p>
      <ul>
        {eggs.map(({ id, hint, note }) =>
          found.includes(id) ? (
            <li key={id} data-found="">
              <b>.{id}</b>
              <p>{note}</p>
            </li>
          ) : (
            <li key={id}>
              <details>
                <summary>
                  <span aria-hidden="true">.{'?'.repeat(id.length)}</span>
                  <span className="sr-only">A hidden file: hint</span>
                </summary>
                <p>{hint}</p>
              </details>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

/** What stands at the end of every program: who wrote it, what was changed, and which version this is. */
export default function Footer() {
  return (
    <footer id="changes" className="footer section--ink">
      <div className="wrap footer__grid">
        <Hidden />

        <div className="footer__history">
          <h2>Changes to this page</h2>
          <ol>
            {history.toReversed().map(({ rev, date, what }) => (
              <li key={rev}>
                <b>
                  <span aria-hidden="true">Δ</span>
                  <span className="sr-only">Change </span>
                  {rev}
                </b>
                <span>{what}</span>
                <span>{date}</span>
              </li>
            ))}
          </ol>
          <p>Delta stands for change, and this is change number three. Hence the name.</p>
        </div>

        <div className="footer__people">
          {team.map(({ id, name, socials }) => (
            <div key={id}>
              <h2 className={`by--${id}`}>{name}</h2>
              <ul>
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
          ))}
        </div>

        <div className="footer__name">
          <Logo />
          <p>
            <b>{site.shortName}</b>
            {site.tagline}
          </p>
          <p>
            © {site.year}. Built on {site.issued}
            {site.revision && (
              <>
                {' '}
                from{' '}
                <a href={`${site.repository}/commit/${site.revision}`} {...newTabProps} className="link">
                  {site.revision}
                  <span className="sr-only"> (the code on GitHub, opens in a new tab)</span>
                </a>
              </>
            )}
            .
          </p>
          {/* For whoever reads bytes: our logo in UTF-8 */}
          <p className="footer__bytes" aria-hidden="true">
            CE 94 33
          </p>
        </div>
      </div>
    </footer>
  );
}
