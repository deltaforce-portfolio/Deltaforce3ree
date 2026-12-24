import { lazy, Suspense, useEffect, useState } from 'react';
import Backup from './components/Backup/Backup.jsx';
import Bar from './components/Bar/Bar.jsx';
import Contact from './components/Contact/Contact.jsx';
import Documents from './components/Documents/Documents.jsx';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary.jsx';
import Footer from './components/Footer/Footer.jsx';
import Gutter from './components/Gutter/Gutter.jsx';
import Handover from './components/Handover/Handover.jsx';
import Hero from './components/Hero/Hero.jsx';
import Options from './components/Options/Options.jsx';
import Process from './components/Process/Process.jsx';
import Projects from './components/Projects/Projects.jsx';
import Promises from './components/Promises/Promises.jsx';
import Questions from './components/Questions/Questions.jsx';
import Services from './components/Services/Services.jsx';
import Team from './components/Team/Team.jsx';
import { SIZE } from './components/Triangle/triangle.js';
import { options } from './data/content.js';
import useTriangle from './hooks/useTriangle.js';
import { listen } from './utils/bus.js';

const Source = lazy(() => import('./components/Source/Source.jsx'));

const SUGGESTED = options.map(({ message }) => message);

export default function App() {
  const triangle = useTriangle(); // changed in the hero, handed over near the end
  const [signature, setSignature] = useState(null); // drawn in the process, stands under the brief
  const [open, setOpen] = useState('03'); // the document that lies open
  const [brief, setBrief] = useState({}); // the answers in the project brief
  const [code, setCode] = useState(null); // the section whose source is being read

  const answer = (more) => setBrief((now) => ({ ...now, ...more }));
  /** The same for buttons further up the page. What the visitor has written with their own words stays. */
  const suggest = ({ message, ...more }) =>
    setBrief((now) => {
      const free = !now.message?.trim() || SUGGESTED.includes(now.message);
      return { ...now, ...more, ...(message && free && { message }) };
    });

  // From the terminal, or from the console: pull hemanth 0.5 0.5
  const { move, commit } = triangle;
  useEffect(
    () =>
      listen('pull', ({ corner, to: [x, y] }) => {
        move(corner, [((x + 1) / 2) * SIZE.width, ((1 - y) / 2) * SIZE.height]);
        commit(corner);
      }),
    [move, commit],
  );
  useEffect(() => listen('code', setCode), []);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ErrorBoundary>
        <Gutter />
      </ErrorBoundary>
      <main id="main" tabIndex={-1}>
        <ErrorBoundary>
          <Hero triangle={triangle} />
          <Promises />
          <Services onBrief={suggest} />
          <Documents open={open} onOpen={setOpen} />
          <Process signature={signature} onSignature={setSignature} onOpen={setOpen} />
          <Projects />
          <Team />
          <Backup />
          <Options onBrief={suggest} />
          <Handover triangle={triangle} />
          <Questions />
          <Contact brief={brief} onBrief={answer} signature={signature} />
        </ErrorBoundary>
      </main>
      <ErrorBoundary>
        <Footer />
        <Bar brief={brief} changes={triangle.changes} />
      </ErrorBoundary>
      {code && (
        <ErrorBoundary key={code}>
          <Suspense fallback={null}>
            <Source id={code} onClose={() => setCode(null)} />
          </Suspense>
        </ErrorBoundary>
      )}
    </>
  );
}
