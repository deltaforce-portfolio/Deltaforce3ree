import { useEffect, useRef, useState } from 'react';
import { countFound, eggs, find } from './eggs.js';
import { rowHeight } from '../Gutter/Gutter.jsx';
import { sections } from '../../data/content.js';
import { listen, tell } from '../../utils/bus.js';

/** What the page knows at this moment, written the way a debugger lists it. */
function look(line) {
  const middle = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 3);
  const file = sections.find(({ id }) => id === middle?.closest('main > section')?.id)?.file ?? 'main.js';
  const seconds = Math.round(performance.now() / 1000);
  return [
    ['line', line],
    ['file', `'${file}'`],
    ['screen', `[${window.innerWidth}, ${window.innerHeight}]`],
    ['here', `'${Math.floor(seconds / 60)} min ${seconds % 60} s'`],
    ['hiddenFiles', `${countFound()} of ${eggs.length}`],
    ['idea', 'undefined'],
  ];
}

/** The page has come to a breakpoint: it stands still, animations too, until the visitor lets it go on. */
export default function Paused() {
  const box = useRef(null);
  const first = useRef(null);
  const still = useRef([]);
  const [stop, setStop] = useState({ values: [] });

  useEffect(
    () =>
      listen('pause', (line) => {
        if (box.current.open) return;
        if (line) window.scrollTo({ top: (line - 1) * rowHeight(), behavior: 'instant' });
        const at = line ?? Math.floor(window.scrollY / rowHeight()) + 1;
        setStop({ line: at, set: Boolean(line), values: look(at) });
        still.current = document.getAnimations().filter(({ playState }) => playState === 'running');
        still.current.forEach((animation) => animation.pause());
        box.current.showModal();
        first.current.focus({ preventScroll: true });
      }),
    [],
  );
  const goOn = () => {
    still.current.forEach((animation) => animation.play());
    find('breakpoint');
  };

  return (
    <dialog
      ref={box}
      className="paused"
      aria-labelledby="paused-title"
      onClose={goOn}
      onKeyDown={(event) => event.key === 'F8' && box.current.close()}
    >
      <h2 id="paused-title">Paused on line {stop.line?.toLocaleString('en-GB')}</h2>
      <p>The page stands still, so you can look at what it knows right now.</p>
      <dl>
        {stop.values.map(([name, value]) => (
          <div key={name}>
            <dt>{name}:</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>
        The last one is up to you:{' '}
        <a href="#contact" className="link" onClick={() => box.current.close()}>
          set idea
        </a>
      </p>
      <div>
        <button ref={first} type="button" className="btn" onClick={() => box.current.close()}>
          Continue
        </button>
        {stop.set && (
          <button
            type="button"
            className="btn btn--plain"
            onClick={() => {
              tell('unbreak', stop.line);
              box.current.close();
            }}
          >
            Remove the breakpoint
          </button>
        )}
      </div>
    </dialog>
  );
}
