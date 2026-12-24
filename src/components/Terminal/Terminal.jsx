import { useCallback, useEffect, useRef, useState } from 'react';
import { find } from '../Eggs/eggs.js';
import { sections, site } from '../../data/content.js';
import { listen, tell } from '../../utils/bus.js';
import { GREETING, whatsappUrl } from '../../utils/enquiry.js';
import { newTabProps } from '../../utils/links.js';
import './Terminal.css';

const typing = (element) => element?.matches?.('input, textarea, select, [contenteditable]');

/** What a command answered: a text, or { table, text }. */
function Output({ output }) {
  const { table, text } = typeof output === 'string' ? { text: output } : output;
  return (
    <>
      {table && (
        <dl>
          {table.map(([name, about], i) => (
            <div key={i}>
              <dt>{name}</dt>
              <dd>{about}</dd>
            </div>
          ))}
        </dl>
      )}
      {text && <pre>{text}</pre>}
    </>
  );
}

/**
 * The menu: every file of the page, with a line to type on. Typing narrows the list down; whatever isn't a file is
 * tried as a command (commands.js, which is only loaded when somebody types).
 */
export default function Terminal({ brief, changes }) {
  const box = useRef(null);
  const field = useRef(null);
  const [text, setText] = useState('');
  const [printed, setPrinted] = useState(null); // what the last command answered: { line, output }
  const [vim, setVim] = useState(null); // the lines typed into Vim, while it is open
  const past = useRef([]);

  const close = useCallback(() => box.current.matches(':popover-open') && box.current.hidePopover(), []);
  const open = useCallback(() => {
    if (!box.current.matches(':popover-open')) box.current.showPopover();
    field.current.focus({ preventScroll: true });
  }, []);
  const go = useCallback(
    (id) => {
      close();
      document.getElementById(id).scrollIntoView();
      window.history.replaceState(null, '', `#${id}`);
    },
    [close],
  );

  const run = useCallback(
    async (line) => {
      const { execute } = await import('./commands.js');
      past.current.push(line);
      setText('');
      const print = (output) => setPrinted(output && { line, output });
      const result = await execute(line, { print, go, close, brief, changes, past: past.current, openVim: () => setVim([]) });
      if (result) print(result);
    },
    [go, close, brief, changes],
  );

  useEffect(() => {
    const onKey = (event) => {
      const wanted = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
      if (!wanted && !(event.key === '/' && !typing(event.target))) return;
      event.preventDefault();
      if (wanted && box.current.matches(':popover-open')) close();
      else open();
    };
    window.addEventListener('keydown', onKey);
    const stop = listen('run', (line) => {
      open();
      run(line);
    });
    return () => {
      window.removeEventListener('keydown', onKey);
      stop();
    };
  }, [open, close, run]);

  const submit = (event) => {
    event.preventDefault();
    const line = text.trim();
    if (!vim) return line && run(line);
    setText('');
    if (!/^:(q|q!|wq|x|qa!?)$/.test(line)) return setVim([...vim, line]);
    setVim(null);
    setPrinted(null);
    return find('vim');
  };

  const wanted = text.trim().toLowerCase();
  const hits = sections.filter(({ file, label, about }) => `${file} ${label} ${about}`.toLowerCase().includes(wanted));
  const showList = !vim && (!printed || wanted);

  return (
    <nav
      ref={box}
      id="terminal"
      popover="auto"
      className="terminal"
      aria-label="Menu"
      data-vim={vim ? '' : undefined}
      onClick={(event) => event.target.closest('a[href^="#"]') && close()}
      onToggle={(event) => {
        const opened = event.newState === 'open';
        // On a phone the keyboard would cover half of the list, so there it waits for a tap
        if (opened && window.matchMedia('(hover: hover)').matches) field.current.focus({ preventScroll: true });
        if (!opened) {
          setText('');
          setPrinted(null);
          setVim(null);
        }
      }}
    >
      {/* Low screens scroll in here, so the line to type on never leaves. Links can be reached by themselves */}
      <div className="terminal__screen" tabIndex={showList ? undefined : 0}>
        {vim && (
          <div className="terminal__vim">
            {Array.from({ length: 12 }, (_, i) => (
              <p key={i}>{vim.slice(-11)[i] ?? '~'}</p>
            ))}
            <p>{vim.length < 3 ? '"your-idea" [New File]' : 'Type :q! and press Enter to leave.'}</p>
          </div>
        )}
        {printed && !wanted && !vim && (
          <div className="terminal__printed" role="status">
            <p>
              <b aria-hidden="true">&gt; </b>
              {printed.line}
            </p>
            <Output output={printed.output} />
          </div>
        )}
        {showList && (
          <ul className="terminal__files">
            {hits.map(({ id, file, label, about }) => (
              <li key={id}>
                <a href={`#${id}`}>
                  <b>{label}</b>
                  <span aria-hidden="true">{file}</span>
                  <small>{about}</small>
                </a>
              </li>
            ))}
            {!hits.length && <li className="terminal__none">No file of that name. Press Enter to run it as a command.</li>}
          </ul>
        )}
      </div>
      <form className="terminal__line" onSubmit={submit}>
        <b aria-hidden="true">{vim ? ':' : '>'}</b>
        <input
          ref={field}
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label="Type the name of a section, or a command"
          placeholder={vim ? '' : 'Where to? Or type help'}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={120}
        />
        <button type="button" popoverTarget="terminal" popoverTargetAction="hide" className="link">
          Close
        </button>
      </form>
      <p className="terminal__write">
        Or write to us:{' '}
        <a href={whatsappUrl(GREETING)} {...newTabProps} className="link">
          WhatsApp
          <span className="sr-only"> (opens in a new tab)</span>
        </a>{' '}
        <a href={`mailto:${site.email}`} className="link">
          Email
        </a>
        <button type="button" className="link terminal__help" onClick={() => tell('run', 'help')}>
          Commands
        </button>
      </p>
    </nav>
  );
}
