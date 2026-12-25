import { useEffect, useRef, useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary.jsx';
import Select from './components/Select/Select.jsx';
import Nav from './components/Nav/Nav.jsx';
import Lights from './components/Lights/Lights.jsx';
import Hero from './components/Hero/Hero.jsx';
import About from './components/About/About.jsx';
import Services from './components/Services/Services.jsx';
import Team from './components/Team/Team.jsx';
import Projects from './components/Projects/Projects.jsx';
import Process from './components/Process/Process.jsx';
import Skills from './components/Skills/Skills.jsx';
import Faq from './components/Faq/Faq.jsx';
import Contact from './components/Contact/Contact.jsx';
import Footer from './components/Footer/Footer.jsx';
import { scenes } from './styles/scenes.js';
import { pickedStyle, useStyle } from './styles/style.js';

export default function App() {
  const [off, setOff] = useState(null); // id of the person who is switched off, if any
  const toggle = (id) => setOff((now) => (now === id ? null : id));
  const select = useRef(null);
  const { style } = useStyle();

  // The pre-rendered page is as tall as the common style. Whoever comes back to another one, with a link to a section,
  // has to be taken there again. (After a reload the browser goes back to the old place by itself.)
  useEffect(() => {
    const section = document.getElementById(location.hash.slice(1));
    if (!section || (pickedStyle() ?? 'common') === 'common') return undefined;
    if (performance.getEntriesByType('navigation')[0]?.type !== 'navigate') return undefined;
    const frame = requestAnimationFrame(() => section.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <ErrorBoundary>
        <Select ref={select} />
      </ErrorBoundary>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ErrorBoundary>
        <Nav onChangePlayer={() => select.current?.open()} />
      </ErrorBoundary>
      <main id="main" tabIndex={-1}>
        {/* What breaks in one style may work in the next */}
        <ErrorBoundary attempt={style}>
          <Hero off={off} onToggle={toggle} />
          <About />
          <Services />
          <Team off={off} onToggle={toggle} />
          <Projects />
          <Process />
          <Skills />
          <Faq />
          <Contact />
        </ErrorBoundary>
      </main>
      <ErrorBoundary attempt={style}>
        <Footer />
        <Lights off={off} onToggle={toggle} />
        {scenes[style].Extras.map((Extra, i) => (
          <Extra key={i} />
        ))}
      </ErrorBoundary>
    </>
  );
}
