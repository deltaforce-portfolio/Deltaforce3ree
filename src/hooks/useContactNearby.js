import { useEffect, useState } from 'react';

/**
 * True while the Contact section is behind the floating buttons (the bottom fifth of the screen),
 * so they can step aside instead of covering the form's fields.
 */
export default function useContactNearby() {
  const [nearby, setNearby] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNearby(entry.isIntersecting), {
      rootMargin: '-80% 0px 0px 0px',
    });
    observer.observe(document.getElementById('contact'));
    return () => observer.disconnect();
  }, []);

  return nearby;
}
