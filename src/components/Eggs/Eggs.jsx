import { useCallback, useEffect, useRef, useState } from 'react';
import { countFound, eggs, find } from './eggs.js';
import Boxes from './Boxes.jsx';
import Moth from './Moth.jsx';
import Paused from './Paused.jsx';
import { listen, tell } from '../../utils/bus.js';
import './Eggs.css';

/** Says that a hidden file has turned up, and leaves by itself. The list at the end of the page keeps it. */
function Found() {
  const box = useRef(null);
  const timer = useRef(0);
  const [egg, setEgg] = useState(null);

  const leave = useCallback(() => box.current?.matches(':popover-open') && box.current.hidePopover(), []);
  const wait = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(leave, 9000);
  }, [leave]);
  useEffect(
    () =>
      listen('found', (id) => {
        setEgg(eggs.find((one) => one.id === id));
        leave(); // out and in again, so that it lies on top of whatever is open by now
        box.current.showPopover();
        wait();
      }),
    [leave, wait],
  );

  const words = egg && `${countFound()} of ${eggs.length} hidden files`;
  return (
    <>
      <p role="status" className="sr-only">
        {egg && `Found: ${egg.id}, ${words}. ${egg.note}`}
      </p>
      <aside
        ref={box}
        popover="manual"
        className="found"
        aria-label="Hidden file"
        onPointerEnter={() => clearTimeout(timer.current)}
        onPointerLeave={wait}
        onFocus={() => clearTimeout(timer.current)}
        onBlur={wait}
      >
        {egg && (
          <>
            <p>
              <b>+ .{egg.id}</b>
              <span>{words}</span>
            </p>
            <p>{egg.note}</p>
            <p>
              <a href="#hidden" className="link" onClick={leave}>
                See the list
              </a>
              <button type="button" className="link" onClick={leave}>
                Close
              </button>
            </p>
          </>
        )}
      </aside>
    </>
  );
}

const MESSAGE = `
        /\\
       /  \\         You read the console. So do we, all day.
      / /\\ \\
     / /  \\ \\       delta()         puts this on your list of hidden files
    / /____\\ \\      delta('help')   opens our terminal
   /__________\\     delta('hire')   you know what this does
`;

/** For everybody who opens the developer tools. */
function greet() {
  window.delta = (command) => {
    if (command) tell('run', String(command));
    else find('console');
    return command ? `Look at the page: ${command}` : 'Found. See the end of the page for the others.';
  };
  console.log(`%c${MESSAGE}`, 'font: 700 13px/1.35 ui-monospace, Consolas, monospace');
}

/** Everything that is hidden on the page and isn't a command in the terminal. Loaded after the page (main.jsx). */
export default function Eggs() {
  useEffect(greet, []);

  // In another tab, this one carries a note
  useEffect(() => {
    const { title } = document;
    const note = () => {
      document.title = document.hidden ? '// TODO: come back' : title;
    };
    document.addEventListener('visibilitychange', note);
    return () => document.removeEventListener('visibilitychange', note);
  }, []);

  return (
    <>
      <Moth />
      <Boxes />
      <Paused />
      <Found />
    </>
  );
}
