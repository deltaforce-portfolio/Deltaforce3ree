import { useEffect, useState } from 'react';

/** Turns true the first time the element is well inside the screen, and stays true. */
export default function useSeen(ref) {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: '-25% 0px -25% 0px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return seen;
}
