import { useEffect, useRef, useState } from 'react';
import { listen, tell } from '../../utils/bus.js';
import './Gutter.css';

/** Height of a line of text in pixels. The numbers count these, from the top of the page. */
export const rowHeight = () => parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.5;

/**
 * Line numbers along the left edge, as in an editor. They belong to the page, so they pass by as it scrolls.
 * A click on one sets a breakpoint, and the page stops there the next time it gets to it (see Eggs).
 */
export default function Gutter() {
  const numbers = useRef(null);
  const [stops, setStops] = useState([]); // lines with a breakpoint
  const [view, setView] = useState({ first: 0, count: 0 });
  const top = useRef(0); // the line at the top of the screen, with its fraction

  useEffect(() => {
    let frame = 0;
    const place = () => {
      frame = 0;
      const row = rowHeight();
      const first = Math.max(0, Math.floor(window.scrollY / row));
      const count = Math.ceil(window.innerHeight / row) + 1;
      numbers.current.style.translate = `0 ${(first * row - window.scrollY).toFixed(1)}px`;
      setView((now) => (now.first === first && now.count === count ? now : { first, count }));
    };
    const ask = () => (frame ||= requestAnimationFrame(place));
    place();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
    };
  }, []);

  useEffect(() => {
    if (!stops.length) return undefined;
    top.current = window.scrollY / rowHeight() + 1;
    const pass = () => {
      const from = top.current;
      const to = window.scrollY / rowHeight() + 1;
      if (Math.abs(to - from) < 0.2) return; // rounding, not scrolling
      top.current = to;
      const line = stops.find((n) => n > Math.min(from, to) + 0.1 && n < Math.max(from, to) + 0.1);
      if (!line) return;
      top.current = line;
      tell('pause', line);
    };
    window.addEventListener('scroll', pass, { passive: true });
    return () => window.removeEventListener('scroll', pass);
  }, [stops]);

  // From the debugger: this breakpoint is no longer needed
  useEffect(() => listen('unbreak', (line) => setStops((now) => now.filter((n) => n !== line))), []);

  const toggle = (event) => {
    const line = Number(event.target.dataset.line);
    if (line) setStops((now) => (now.includes(line) ? now.filter((n) => n !== line) : [...now, line]));
  };

  return (
    <div className="gutter" aria-hidden="true" onClick={toggle}>
      <div ref={numbers}>
        {Array.from({ length: view.count }, (_, i) => view.first + i + 1).map((line) => (
          <span key={line} data-line={line} data-stop={stops.includes(line) || undefined}>
            {line}
          </span>
        ))}
      </div>
    </div>
  );
}
