import { useEffect, useImperativeHandle, useRef } from 'react';
import BinaryPortrait from '../BinaryPortrait/BinaryPortrait.jsx';
import memberArt from '../../data/memberArt.json';
import { players, team } from '../../data/content.js';
import { pickedStyle, pickStyle, usePickedStyle } from '../../styles/style.js';
import './Select.css';

const SHEET = [
  ['Special power', 'power'],
  ['Weakness', 'weakness'],
  ['Likes', 'likes'],
];

/** A phone's own bars take on the colour of what is on the screen */
const paintBars = (el) => {
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(el).backgroundColor;
};

/** Focuses the screen as a whole, so none of the three is favoured and the keys 1, 2 and 3 work at once */
const show = (dialog) => {
  dialog.showModal();
  dialog.focus();
  dialog.scrollTop = 0; // focusing something taller than the window scrolls it
  paintBars(dialog);
};

/** The second half of a double click would press whatever lies under the screen that has just gone */
const ignoreSecondClick = () => {
  const ignore = (e) => {
    if (e.detail < 2) return;
    e.preventDefault();
    e.stopPropagation();
  };
  document.addEventListener('click', ignore, true);
  setTimeout(() => document.removeEventListener('click', ignore, true), 500);
};

/**
 * The opening screen: pick one of us, and the site turns into that person's style. Each player already stands in
 * front of a piece of it. It is part of the pre-rendered page, so it is there before React is, and can already be
 * used then (`data-pick`, see public/style.js). Whoever has picked before doesn't see it (Select.css) until they ask
 * for it with the button in the menu bar.
 */
export default function Select({ ref }) {
  const dialog = useRef(null);
  const picked = usePickedStyle();

  useImperativeHandle(ref, () => ({ open: () => show(dialog.current) }), []);

  // Pre-rendered it is only a box on top of the page. This makes it a real dialog, or puts it away.
  useEffect(() => {
    const el = dialog.current;
    if (!el.matches(':modal')) el.removeAttribute('open');
    if (pickedStyle()) paintBars(document.body);
    else if (!el.open) show(el);
  }, []);

  const pick = (style) => pickStyle(style, () => dialog.current.close());
  const onKeyDown = (e) => {
    const player = players[Number(e.key) - 1];
    if (player && !e.ctrlKey && !e.altKey && !e.metaKey) pick(player.style);
  };

  return (
    <dialog
      ref={dialog}
      open
      className="select"
      aria-labelledby="select-title"
      onKeyDown={onKeyDown}
      onClose={() => {
        paintBars(document.body);
        ignoreSecondClick();
      }}
      onCancel={(e) => {
        if (picked) return;
        e.preventDefault(); // Escape on the first visit: straight to the site, in the common style
        pick('common');
      }}
    >
      <div className="select__head">
        <h2 id="select-title">Choose your player</h2>
        <p>
          Same team, same work. Whoever you pick decides how this site looks, and you can change your mind at any time.
        </p>
      </div>

      <ol className="select__players">
        {players.map((player, i) => {
          const { name } = team.find((m) => m.id === player.id);
          return (
            // The whole card can be clicked; the button in it is for everybody without a mouse
            <li
              key={player.id}
              className={`player player--${player.style}`}
              data-pick={player.style}
              onClick={() => pick(player.style)}
            >
              <div className="player__portrait">
                <BinaryPortrait cols={memberArt.cols} rows={memberArt.rows} cells={memberArt.members[player.id]} />
              </div>
              <div className="player__sheet">
                <p className="player__number">Player {i + 1}</p>
                <h3 className="player__name">{name}</h3>
                <dl>
                  {SHEET.map(([label, key]) => (
                    <div key={key}>
                      <dt>{label}</dt>
                      <dd>{player[key]}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" className="player__pick">
                  {player.style === picked ? 'Keep' : 'Play'}
                  <span className="player__as">{player.style === picked ? ` ${name}` : ` as ${name}`}</span>
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <button type="button" className="select__all" data-pick="common" onClick={() => pick('common')}>
        <span className="select__lights" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>
          <b>{picked === 'common' ? 'Keep' : 'Take'} all three of us</b> and {picked !== 'common' && 'see '}the style we share
        </span>
      </button>
    </dialog>
  );
}
