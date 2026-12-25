import { useEffect, useState } from 'react';

/**
 * True while a floating (position: fixed) element sits on top of anything matching `selector`,
 * so it can step aside. Works at any screen size: only the spot behind the element is watched.
 * `again`: anything that changes when the elements on the page have been replaced by others.
 */
export default function useCovering(ref, selector, again) {
  const [covering, setCovering] = useState(false);

  useEffect(() => {
    let observer;
    const watch = () => {
      observer?.disconnect();
      const { offsetTop, offsetLeft } = ref.current;
      const behind = new Set();
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? behind.add(e.target) : behind.delete(e.target)));
          setCovering(behind.size > 0);
        },
        // Shrinks the watched area to the bottom-right corner that starts at the element (plus 8px)
        { rootMargin: `${8 - offsetTop}px 0px 0px ${8 - offsetLeft}px` },
      );
      document.querySelectorAll(selector).forEach((el) => observer.observe(el));
    };
    watch();
    window.addEventListener('resize', watch);
    return () => {
      window.removeEventListener('resize', watch);
      observer.disconnect();
    };
  }, [ref, selector, again]);

  return covering;
}
