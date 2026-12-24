import { useEffect, useRef, useState } from 'react';
import { highlight } from './highlight.js';
import { sections, site } from '../../data/content.js';
import { newTabProps } from '../../utils/links.js';
import '../File/File.css';
import './Source.css';

// Every file of every section as text. Nothing is fetched until somebody opens it
const files = import.meta.glob(
  '../{Hero,Promises,Services,Documents,Process,Projects,Team,Backup,Quality,Options,Handover,Questions,Contact}/*.{js,jsx,css}',
  { query: '?raw', import: 'default' },
);

/** The files a section is made of, the one that says what is on the page first. */
function filesOf(id) {
  const folder = id === 'home' ? 'Hero' : id[0].toUpperCase() + id.slice(1);
  const main = `../${folder}/${folder}.jsx`;
  const rest = Object.keys(files).filter((path) => path.startsWith(`../${folder}/`) && path !== main);
  return [main, ...rest];
}

/** A window with the real code of a section: what the visitor just looked at, the way we look at it. */
export default function Source({ id, onClose }) {
  const box = useRef(null);
  const paths = filesOf(id);
  const [path, setPath] = useState(paths[0]);
  const [code, setCode] = useState({}); // path → lines
  const lines = code[path];

  useEffect(() => box.current.showModal(), []);
  useEffect(() => {
    let wanted = true;
    files[path]().then((text) => wanted && setCode((now) => ({ ...now, [path]: highlight(text.replace(/\r/g, '')) })));
    return () => {
      wanted = false;
    };
  }, [path]);

  const { label } = sections.find((section) => section.id === id);
  return (
    <dialog
      ref={box}
      className="source section--ink"
      aria-labelledby="source-title"
      onClose={onClose}
      onClick={(event) => event.target === box.current && box.current.close()} // beside the window
    >
      <div className="source__window">
        <header>
          <h2 id="source-title">The code of “{label}”</h2>
          <button type="button" className="link" onClick={() => box.current.close()}>
            Close
          </button>
        </header>
        <ul>
          {paths.map((one) => (
            <li key={one}>
              <button type="button" aria-pressed={one === path} onClick={() => setPath(one)}>
                {one.split('/').at(-1)}
              </button>
            </li>
          ))}
        </ul>
        {/* A new file starts at its top, hence the key */}
        <pre key={path} tabIndex={0} aria-label={path.split('/').at(-1)}>
          <code>
            {lines?.map((line, i) => (
              <span key={i} className="ln">
                {line.map(({ text, kind }, j) => (kind ? <i key={j} data-kind={kind}>{text}</i> : text))}
                {'\n'}
              </span>
            ))}
          </code>
        </pre>
        <footer>
          <p>{lines ? `${lines.length} lines, two spaces, no tabs.` : 'Loading'} This is what the page really runs on.</p>
          <a
            href={`${site.repository}/blob/${site.revision || 'main'}/src/components/${path.slice(3)}`}
            {...newTabProps}
            className="link"
          >
            See it on GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </footer>
      </div>
    </dialog>
  );
}
