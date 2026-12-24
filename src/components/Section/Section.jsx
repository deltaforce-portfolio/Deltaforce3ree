import { useEffect, useRef, useState } from 'react';
import { sections } from '../../data/content.js';
import { tell } from '../../utils/bus.js';
import './Section.css';

/**
 * One file of the page. Its heading needs the id `<id>-title` and the class `title`. In the corner stands the
 * file's name, which opens the code the section is made of. The colour of the ground comes from content.js.
 */
export default function Section({ id, className = '', children }) {
  const { ground, file, label } = sections.find((section) => section.id === id);
  const section = useRef(null);
  const [here, setHere] = useState(false); // in the middle of the screen: the cursor is in its heading

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setHere(entry.isIntersecting), { rootMargin: '-50% 0px' });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={section}
      id={id}
      aria-labelledby={`${id}-title`}
      className={`section section--${ground} ${id} ${className}`}
      data-here={here || undefined}
    >
      <button type="button" className="section__file" onClick={() => tell('code', id)}>
        {file}
        <span aria-hidden="true">&lt;/&gt;</span>
        <span className="sr-only">: show the code of the section {label}</span>
      </button>
      {children}
    </section>
  );
}
