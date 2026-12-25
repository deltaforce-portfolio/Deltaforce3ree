import { useEffect, useRef } from 'react';
import { scenes } from '../../styles/scenes.js';
import { useStyle } from '../../styles/style.js';
import './Hero.css';

/**
 * The words are the same in every style. The scene around them is the style's own: always a triangle that takes
 * three things to make, one for each of us, so with one of us switched off (`off`) it fails.
 */
export default function Hero({ off, onToggle }) {
  const hero = useRef(null);
  const text = useRef(null);
  const { style, words } = useStyle();
  const { Hero: Scene } = scenes[style];

  // On upright screens the triangle fills whatever height the words leave free (see --stage in Hero.css)
  useEffect(() => {
    const measure = () => hero.current?.style.setProperty('--stage', `${text.current?.offsetTop}px`);
    const observer = new ResizeObserver(measure);
    observer.observe(hero.current);
    observer.observe(text.current);
    return () => observer.disconnect();
  }, [style]);

  return (
    <section id="home" ref={hero} className="hero" data-off={off} aria-labelledby="hero-title">
      <Scene hero={hero} off={off} onToggle={onToggle}>
        <div ref={text} className="wrap hero__text">
          <h1 id="hero-title" className="hero__title">
            <span>Three minds.</span> <span>One vision.</span> <span>Infinite possibilities.</span>
          </h1>
          <p className="lead hero__lead">
            <span>We are Deltaforce3ree, three developers who design and build websites, web apps and mobile apps.</span>
            {off && <span>{words.hero.off[off]}</span>}
          </p>
          <div className="hero__actions">
            <a href="#contact" className="btn">
              Start a project
              <span className="btn__tip" aria-hidden="true" />
            </a>
            <a href="#projects" className="link">
              See our work
            </a>
          </div>
        </div>
      </Scene>
    </section>
  );
}
