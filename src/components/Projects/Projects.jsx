import { useState } from 'react';
import Choice from '../Choice/Choice.jsx';
import Section from '../Section/Section.jsx';
import { projects } from '../../data/content.js';
import Debugger from './Debugger.jsx';
import Facts from './Facts.jsx';
import { systems } from './systems.js';
import './Projects.css';

const OPTIONS = projects.map(({ id, title }) => ({ value: id, label: title }));

/**
 * Our work in a debugger, the tool programmers use to stop a program and go through it one step at a time.
 * All four projects are in the page. They share one place, so changing between them moves nothing.
 */
export default function Projects() {
  const [open, setOpen] = useState(projects[0].id);

  return (
    <Section id="projects">
      <div className="wrap">
        <div className="projects__head">
          <h2 id="projects-title" className="title">
            Step through our work.
          </h2>
          <p className="lead">
            Anybody can show you a screen. Pick a part of it and step into it, one layer at a time, until you reach the
            place where the data lives.
          </p>
        </div>

        <Choice legend="Project" options={OPTIONS} value={open} onChange={setOpen} />

        <div className="projects__all">
          {projects.map((project) => (
            <article
              key={project.id}
              className="project"
              aria-labelledby={`project-${project.id}`}
              data-away={project.id !== open || undefined}
            >
              <Debugger project={project} system={systems[project.id]} />
              <Facts project={project} />
            </article>
          ))}
        </div>
      </div>
    </Section>
  );
}
