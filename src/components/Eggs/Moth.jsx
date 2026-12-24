import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { find, mothFile, useFound } from './eggs.js';
import { prefersReducedMotion } from '../../utils/motion.js';

const OPEN = String.raw`  \   /
/%%\o/%%\
\%/ | \%/`;
const CLOSED = String.raw`  \   /
  %\o/%
  % | %`;
const FLIGHT = 1300; // ms
const SPOTS = [0.06, 0.24, 0.42]; // shares of the section's width. Further right hangs the file tab

/**
 * The bug our own test complains about. It sits above the heading of a section, a different one on every visit,
 * and flutters off when somebody comes near. Twice, then it has had enough.
 */
export default function Moth() {
  const caught = useFound().includes('moth');
  const moth = useRef(null);
  const flights = useRef(0);
  const [spot, setSpot] = useState(1);
  const [flying, setFlying] = useState(false);
  const [open, setOpen] = useState(true);

  // Wings: quick in the air, now and then while it sits
  useEffect(() => {
    if (caught || prefersReducedMotion()) return undefined;
    const timer = setInterval(() => setOpen((now) => !now), flying ? 90 : 1700);
    return () => clearInterval(timer);
  }, [caught, flying]);

  const fly = () => {
    if (flying || flights.current >= 2 || prefersReducedMotion()) return false;
    flights.current += 1;
    const from = moth.current.getBoundingClientRect().left;
    const next = (spot + 1 + (flights.current % 2)) % SPOTS.length;
    setFlying(true);
    setSpot(next);
    requestAnimationFrame(() => {
      const way = from - moth.current.getBoundingClientRect().left;
      // Moths don't fly straight
      const at = (t, y) => ({ translate: `${(way * (1 - t)).toFixed(1)}px ${y}px` });
      const flight = moth.current.animate(
        [at(0, 0), at(0.12, -20), at(0.3, 14), at(0.45, -24), at(0.62, 10), at(0.8, -16), at(1, 0)],
        { duration: FLIGHT, easing: 'linear' },
      );
      flight.finished.then(() => setFlying(false), () => setFlying(false));
    });
    return true;
  };

  const section = !caught && document.getElementById(mothFile().id);
  if (!section) return null;
  return createPortal(
    <button
      ref={moth}
      type="button"
      className="moth"
      style={{ left: `calc(var(--gutter) + ${SPOTS[spot]} * (100% - 2 * var(--gutter)))` }}
      onPointerEnter={(event) => event.pointerType === 'mouse' && fly()}
      // A finger has no way to come near, so its first tap only scares the moth. The Enter key catches it at once
      onClick={(event) => {
        const finger = event.nativeEvent.pointerType === 'touch' && flights.current < 1;
        if (!(finger && fly()) && !flying) find('moth');
      }}
    >
      <span className="sr-only">A moth. Catch it</span>
      <span aria-hidden="true">{open ? OPEN : CLOSED}</span>
    </button>,
    section,
  );
}
