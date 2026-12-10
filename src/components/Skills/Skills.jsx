import { FileCode2, Palette, Braces, Atom, Layers, Server, Route, Database, GitBranch, PenTool } from 'lucide-react';
import SectionHeading from '../SectionHeading/SectionHeading.jsx';
import Reveal from '../Reveal/Reveal.jsx';
import { skillGroups } from '../../data/content.js';
import './Skills.css';

// Explicit map keeps the bundle small (only these icons are included).
const iconMap = { FileCode2, Palette, Braces, Atom, Layers, Server, Route, Database, GitBranch, PenTool };

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section">
      <div className="container-x">
        <SectionHeading index="06" eyebrow="Our Skills" title="Our collective toolkit." id="skills-title">
          The technologies we use to design, build, and ship modern web experiences — across the whole stack.
        </SectionHeading>

        <div className="skills__table">
          {skillGroups.map((group, gi) => (
            <Reveal key={group.title} delay={gi * 60} className="skill-row">
              <div className="skill-row__head">
                <h3 className="skill-row__title">{group.title}</h3>
                <span className="skill-row__count label">
                  {String(group.skills.length).padStart(2, '0')} {group.skills.length === 1 ? 'tool' : 'tools'}
                </span>
              </div>
              <p className="skill-row__desc">{group.description}</p>
              <ul className="skill-row__list">
                {group.skills.map(({ name, icon }) => {
                  const Icon = iconMap[icon] ?? Braces;
                  return (
                    <li key={name} className="skill-chip">
                      <Icon size={16} strokeWidth={1.5} className="skill-chip__icon" aria-hidden="true" />
                      <span className="skill-chip__name">{name}</span>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
