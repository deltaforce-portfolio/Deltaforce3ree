import { useEffect, useState } from 'react';

/** From the bottom of the pile to the top. They lie on the page only while it opens; letter.css moves them. */
const PARTS = ['shade-top', 'shade-bottom', 'back-bottom', 'back-top', 'back-half'];

/**
 * Whoever turns to this style gets it as a letter, folded in half and in thirds: it opens to the right, up and down. The
 * browser has a picture of the new page for that, but none of the back of the paper and of the shade between the folds.
 * So here they are, for as long as the letter needs. After that they would be in the way when the visitor picks another style.
 */
export default function Letter() {
  const [read, setRead] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setRead(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (read) return null;
  return PARTS.map((part) => (
    <i
      key={part}
      className={`letter letter--${part}`}
      style={{ viewTransitionName: `letter-${part}` }}
      aria-hidden="true"
    />
  ));
}
