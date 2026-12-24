import { useEffect, useRef, useState } from 'react';
import { WhatsappIcon } from '../BrandIcons/BrandIcons.jsx';
import { useFound } from '../Eggs/eggs.js';
import { rowHeight } from '../Gutter/Gutter.jsx';
import Logo from '../Logo/Logo.jsx';
import Terminal from '../Terminal/Terminal.jsx';
import { sections, site } from '../../data/content.js';
import { tell } from '../../utils/bus.js';
import { GREETING, whatsappUrl } from '../../utils/enquiry.js';
import { newTabProps } from '../../utils/links.js';
import './Bar.css';

/** The file in the middle of the screen, and the line at its top. */
function Where() {
  const [current, setCurrent] = useState(sections[0].file);
  const line = useRef(null);

  useEffect(() => {
    let frame = 0;
    const count = () => {
      frame = 0;
      const row = rowHeight();
      const at = Math.floor(window.scrollY / row) + 1;
      const all = Math.ceil(document.documentElement.scrollHeight / row);
      line.current.textContent = `Ln ${at.toLocaleString('en-GB')} of ${all.toLocaleString('en-GB')}`;
    };
    const ask = () => (frame ||= requestAnimationFrame(count));
    count();
    window.addEventListener('scroll', ask, { passive: true });
    const size = new ResizeObserver(ask);
    size.observe(document.body);

    const middle = new IntersectionObserver(
      (entries) => {
        const here = entries.find((entry) => entry.isIntersecting);
        if (here) setCurrent(sections.find(({ id }) => id === here.target.id).file);
      },
      { rootMargin: '-50% 0px' },
    );
    sections.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) middle.observe(section);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', ask);
      size.disconnect();
      middle.disconnect();
    };
  }, []);

  return (
    <p className="bar__where" aria-hidden="true">
      <b>{current}</b>
      <span ref={line} />
    </p>
  );
}

/**
 * The status bar of an editor, at the bottom of every screen. It is the only thing that stays while the page
 * scrolls: the menu, where you are, and the way to us.
 */
export default function Bar({ brief, changes }) {
  const found = useFound();

  return (
    <header className="bar">
      <a href="#home" className="bar__name" aria-label={`${site.shortName}, top of the page`}>
        <Logo />
        <span>{site.shortName}</span>
      </a>
      {/* The browser opens it by itself, so it works before, and without, any JavaScript */}
      <button type="button" popoverTarget="terminal" className="bar__menu">
        Menu
        <kbd aria-hidden="true">Ctrl K</kbd>
      </button>
      <Where />
      <button type="button" className="bar__warning" onClick={() => tell('run', 'lint main.js')}>
        {found.includes('semicolon') ? 'No warnings' : '1 warning'}
      </button>
      <a
        href={whatsappUrl(GREETING)}
        {...newTabProps}
        className="bar__whatsapp"
        aria-label="WhatsApp (opens in a new tab)"
      >
        <WhatsappIcon width={20} height={20} />
        <span>WhatsApp</span>
      </a>
      <a href="#contact" className="bar__start">
        Start <span>a project</span>
      </a>
      <Terminal brief={brief} changes={changes} />
    </header>
  );
}
