import SectionHeading from '../SectionHeading/SectionHeading.jsx';
import ProjectCard from '../ProjectCard/ProjectCard.jsx';
import { projects } from '../../data/content.js';
import './Projects.css';

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="section">
      <div className="container-x">
        <SectionHeading index="04" eyebrow="Selected Work" title="Things we've built." id="projects-title">
          A selection of our work — from ideas on a whiteboard to products on the web.
        </SectionHeading>

        <div className="projects__list">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
