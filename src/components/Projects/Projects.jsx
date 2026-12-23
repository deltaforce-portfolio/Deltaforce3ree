import { useEffect, useRef, useState } from 'react';
import { projects, team } from '../../data/content.js';
import useSeen from '../../hooks/useSeen.js';
import { isRealUrl, newTabProps } from '../../utils/links.js';
import './Projects.css';

/*
 * Roadside billboards that change their picture are rows of three-sided slats, turning together.
 * Three sides, three projects. The section takes on the colour that the makers' lights mix to.
 */
const SLATS = 16;
const LIGHT = { praveen: 'red', hemanth: 'green', navaneeth: 'blue' };
const MIX = {
  'praveen hemanth': 'yellow',
  'hemanth navaneeth': 'cyan',
  'praveen navaneeth': 'pink',
  'praveen hemanth navaneeth': 'white',
};

/** The people who made a project, always in red, green, blue order, and the colour they mix to. */
const makersOf = ({ makers }) => {
  const people = team.filter((m) => makers.includes(m.id));
  const ids = people.map((m) => m.id).join(' ');
  return { people, color: LIGHT[ids] ?? MIX[ids] };
};

function Billboard({ turn, label }) {
  const board = useRef(null);
  const [near, setNear] = useState(false); // the posters are only downloaded when the visitor gets close
  const seen = useSeen(board);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
      rootMargin: '100% 0px',
    });
    observer.observe(board.current);
    return () => observer.disconnect();
  }, []);

  return (
    // Turns round to the first project when it scrolls into view
    <div ref={board} className="billboard" role="img" aria-label={label} style={{ '--turn': turn - (seen ? 0 : 1) }}>
      <div className="billboard__face">
        {Array.from({ length: SLATS }, (_, i) => (
          <div key={i} className="slat" style={{ '--i': i }}>
            {projects.map(({ title, poster }, side) => (
              <div
                key={title}
                className="slat__side"
                style={{ '--side': side, backgroundImage: near ? `url(${poster})` : undefined }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Projects() {
  // Counts up or down without wrapping round, so the slats always take the short way
  const [turn, setTurn] = useState(0);
  const current = ((turn % 3) + 3) % 3;
  const { color } = makersOf(projects[current]);

  const show = (i) => {
    const ahead = (i - current + 3) % 3;
    setTurn(turn + (ahead === 2 ? -1 : ahead));
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="section projects"
      data-dark={color === 'blue' || undefined}
      style={{ '--mix': `var(--color-${color})` }}
    >
      <div className="wrap projects__grid">
        <div className="projects__head">
          <h2 id="projects-title" className="title">
            Three sides, three projects.
          </h2>
          <p className="lead">
            This billboard turns on three-sided slats. The light around it is mixed from the people who made the project.
          </p>
        </div>

        <div className="projects__board">
          <Billboard turn={turn} label={`Billboard for ${projects[current].title}`} />
          <div className="projects__switch" role="group" aria-label="Turn the billboard to">
            {projects.map(({ title }, i) => (
              <button key={title} type="button" aria-pressed={i === current} onClick={() => show(i)}>
                {title}
              </button>
            ))}
          </div>
        </div>

        {/* All three share one spot, so turning the board never moves the page */}
        <div className="projects__details">
          {projects.map((project, i) => {
            const { people, color: mixed } = makersOf(project);
            return (
              <article key={project.title} className={i === current ? 'is-active' : undefined}>
                <ul className="makers" aria-label="Made by">
                  {people.map((m) => (
                    <li key={m.id}>
                      <span style={{ '--c': `var(--color-${LIGHT[m.id]})` }} aria-hidden="true" />
                      {m.name}
                    </li>
                  ))}
                </ul>
                <h3>{project.title}</h3>
                <p className="projects__category">{project.category}</p>
                <p>{project.description}</p>
                <p className="projects__tech">
                  <span className="sr-only">Built with </span>
                  {project.tech.join(', ')}
                </p>
                <p className="projects__mix">
                  {people.length > 1
                    ? `${people.map((m) => `${m.name}’s ${LIGHT[m.id]}`).join(' and ')} make ${mixed}.`
                    : `${people[0].name}’s ${mixed}, on its own.`}
                </p>
                {[
                  [project.link, 'View project'],
                  [project.code, 'See the code'],
                ]
                  .filter(([href]) => isRealUrl(href))
                  .map(([href, text]) => (
                    <a key={text} href={href} {...newTabProps} className="btn">
                      {text}
                      <span className="sr-only">
                        {' '}
                        of {project.title} (opens in a new tab)
                      </span>
                      <span className="btn__tip" aria-hidden="true" />
                    </a>
                  ))}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
