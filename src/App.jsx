import { useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary.jsx';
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

export default function App() {
  const [off, setOff] = useState(null); // id of the person whose light is switched off, if any
  const toggle = (id) => setOff((now) => (now === id ? null : id));

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ErrorBoundary>
        <Nav />
      </ErrorBoundary>
      <main id="main" tabIndex={-1}>
        <ErrorBoundary>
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
      <ErrorBoundary>
        <Footer />
        <Lights off={off} onToggle={toggle} />
      </ErrorBoundary>
    </>
  );
}
