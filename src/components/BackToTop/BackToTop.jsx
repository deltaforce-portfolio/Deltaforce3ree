import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import useContactNearby from '../../hooks/useContactNearby.js';
import './BackToTop.css';

export default function BackToTop() {
  const [scrolled, setScrolled] = useState(false);
  const show = !useContactNearby() && scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <a
      href="#home"
      aria-label="Back to top"
      inert={!show}
      className={`back-to-top ${show ? '' : 'back-to-top--hidden'}`}
    >
      <ArrowUp size={18} aria-hidden="true" />
    </a>
  );
}
