import { useEffect, useRef } from 'react';

/**
 * Fades the element in once it scrolls into view (styles in Reveal.css).
 * Content is visible by default and only hidden here, while still off-screen, so nothing goes
 * missing if JavaScript is off or fails to load.
 */
export default function useReveal() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.replace('reveal--waiting', 'reveal--shown');
          observer.disconnect();
        } else {
          el.classList.add('reveal--waiting');
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      el.classList.remove('reveal--waiting');
    };
  }, []);

  return ref;
}
