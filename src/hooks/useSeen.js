import { useEffect, useState } from 'react';

/**
 * Turns true the first time the element is well inside the screen, and stays true. What ends the page
 * never gets that far up a tall screen, so for that `share` says how much of it has to show instead.
 */
export default function useSeen(ref, share = 0) {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= share)) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: share, rootMargin: share ? '0px' : '-25% 0px -25% 0px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, share]);

  return seen;
}
