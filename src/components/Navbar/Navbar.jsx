import { useEffect, useRef, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { navLinks } from '../../data/content.js';
import Logo from '../Logo/Logo.jsx';
import './Navbar.css';

// "Contact" gets its own button on desktop, so it's left out of the text links.
const desktopLinks = navLinks.filter((l) => l.href !== '#contact');

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('#home');
  const toggleRef = useRef(null);

  // Solid background after scrolling
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Highlight the section currently in view
  useEffect(() => {
    const sections = navLinks.map((l) => document.querySelector(l.href)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`));
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Close mobile menu on Escape / when resizing to desktop
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus(); // the focused menu link is about to disappear
    };
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  return (
    <header className={`navbar ${scrolled || open ? 'navbar--solid' : ''}`}>
      <nav className="container-x navbar__inner" aria-label="Primary">
        <Logo />

        <ul className="navbar__links">
          {desktopLinks.map((link) => {
            const isActive = active === link.href;
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`navbar__link ${isActive ? 'navbar__link--active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                >
                  {isActive && <span className="navbar__indicator" aria-hidden="true" />}
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>

        <a href="#contact" className="btn-primary navbar__cta">
          Contact
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="navbar__toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      <div id="mobile-menu" className={`mobile-menu ${open ? 'mobile-menu--open' : ''}`}>
        <ul className="container-x mobile-menu__list">
          {navLinks.map((link, i) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={active === link.href ? 'location' : undefined}
                className={`mobile-menu__link ${active === link.href ? 'mobile-menu__link--active' : ''}`}
              >
                {link.label}
                <span className="mobile-menu__index" aria-hidden="true">
                  0{i + 1}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
