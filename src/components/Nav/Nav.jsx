import { useEffect, useRef, useState } from 'react';
import { navLinks, players, site, team } from '../../data/content.js';
import { useStyle } from '../../styles/style.js';
import { GREETING, whatsappUrl } from '../../utils/enquiry.js';
import { newTabProps } from '../../utils/links.js';
import './Nav.css';

/*
 * The site has nine sections, and a triangle three rows deep has nine cells: 1 + 3 + 5. So the
 * triangle in the corner is the menu, and it fills up cell by cell as the visitor scrolls.
 */
const COLORS = ['white', 'yellow', 'pink', 'red', 'green', 'cyan', 'blue', 'pink', 'white'];

/** Rows start at cells 0, 1 and 4, the square numbers. Positions are in half cells from the left edge. */
const cells = navLinks.map((link, i) => {
  const row = Math.floor(Math.sqrt(i));
  const place = i - row * row;
  return { ...link, row, left: 2 - row + place, up: place % 2 === 0, color: `var(--color-${COLORS[i]})` };
});

const points = ({ row, left, up }) => {
  const [flat, tip] = up ? [row + 1, row] : [row, row + 1];
  return `${left},${flat * 1.732} ${left + 2},${flat * 1.732} ${left + 1},${tip * 1.732}`;
};

/** Us as the corners of a triangle: whoever the visitor plays as is lit up. */
const CORNERS = [
  { cx: 12, cy: 5, color: 'red' },
  { cx: 5, cy: 17, color: 'green' },
  { cx: 19, cy: 17, color: 'blue' },
];

function PlayerButton({ onClick }) {
  const { style } = useStyle();
  const player = players.find((p) => p.style === style);
  return (
    <button
      type="button"
      className={player ? 'nav__player' : 'nav__player common-only'}
      aria-haspopup="dialog"
      onClick={onClick}
    >
      <svg viewBox="0 0 24 22" aria-hidden="true">
        {team.map(({ id }, i) => {
          const { color, ...place } = CORNERS[i];
          const lit = !player || player.id === id;
          return <circle key={id} {...place} r="4" style={{ fill: lit ? `var(--color-${color})` : undefined }} />;
        })}
      </svg>
      <span className="sr-only">Change player. Now: </span>
      <span className="nav__player-name">{team.find((m) => m.id === player?.id)?.name ?? 'All three'}</span>
    </button>
  );
}

export default function Nav({ onChangePlayer }) {
  const [active, setActive] = useState(0);
  const menu = useRef(null);

  // Which section crosses the middle of the screen. At the footer the triangle stays full.
  useEffect(() => {
    const sections = [...navLinks.map((l) => l.href), 'footer'].map((s) => document.querySelector(s));
    const last = navLinks.length - 1;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Math.min(last, sections.indexOf(e.target)))),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => s && observer.observe(s)); // a broken section is missing (see ErrorBoundary)
    return () => observer.disconnect();
  }, []);

  const close = () => menu.current.close();

  return (
    <>
      <header className="nav">
        <a href="#home" className="nav__brand" aria-label="Deltaforce3ree, back to the top">
          Deltaforce3ree
        </a>
        <div className="nav__side">
          <a href="#contact" className="nav__cta">
            Start a project
          </a>
          <PlayerButton onClick={onChangePlayer} />
          <button type="button" className="nav__menu" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>
            <span className="nav__menu-label">Menu</span>
            <svg viewBox="-0.2 -0.2 6.4 5.6" aria-hidden="true">
              {cells.map((cell, i) => (
                <polygon key={cell.href} points={points(cell)} style={{ fill: i <= active ? cell.color : undefined }} />
              ))}
            </svg>
          </button>
        </div>
      </header>

      <dialog ref={menu} className="menu" aria-label="Menu">
        <button type="button" className="menu__close" onClick={close}>
          Close
        </button>
        <nav aria-label="Sections">
          <ul className="menu__triangle">
            {cells.map((cell, i) => (
              <li
                key={cell.href}
                className={`menu__cell menu__cell--${cell.up ? 'up' : 'down'}`}
                style={{ '--left': cell.left, '--row': cell.row, '--c': cell.color }}
              >
                <a href={cell.href} onClick={close} aria-current={i === active ? 'location' : undefined}>
                  {cell.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="menu__contact">
          <a href={`mailto:${site.email}`} className="link">
            {site.email}
          </a>
          <a href={whatsappUrl(GREETING)} {...newTabProps} className="link">
            WhatsApp<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </dialog>
    </>
  );
}
