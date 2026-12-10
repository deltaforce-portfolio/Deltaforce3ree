import Navbar from './components/Navbar/Navbar.jsx';
import ScrollProgress from './components/ScrollProgress/ScrollProgress.jsx';
import Hero from './components/Hero/Hero.jsx';
import TechMarquee from './components/TechMarquee/TechMarquee.jsx';
import About from './components/About/About.jsx';
import Services from './components/Services/Services.jsx';
import Team from './components/Team/Team.jsx';
import Projects from './components/Projects/Projects.jsx';
import Process from './components/Process/Process.jsx';
import Skills from './components/Skills/Skills.jsx';
import Contact from './components/Contact/Contact.jsx';
import Footer from './components/Footer/Footer.jsx';
import BackToTop from './components/BackToTop/BackToTop.jsx';

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollProgress />
      <Navbar />
      <main id="main">
        <Hero />
        <TechMarquee />
        <About />
        <Services />
        <Team />
        <Projects />
        <Process />
        <Skills />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
