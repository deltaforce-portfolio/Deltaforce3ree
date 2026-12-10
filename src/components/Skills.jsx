import { FileCode2, Palette, Braces, Atom, Layers, Server, Route, Database, GitBranch, PenTool } from 'lucide-react';
import SectionHeading from './SectionHeading.jsx';
import Reveal from './Reveal.jsx';
import { skills } from '../data/content.js';

// Explicit map keeps the bundle small (only these icons are included).
const iconMap = { FileCode2, Palette, Braces, Atom, Layers, Server, Route, Database, GitBranch, PenTool };

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section">
      <div className="container-x">
        <SectionHeading eyebrow="Our Skills" title="Our collective toolkit" id="skills-title">
          The technologies we use to design, build, and ship modern web experiences.
        </SectionHeading>

        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {skills.map(({ name, icon }, i) => {
            const Icon = iconMap[icon] ?? Braces;
            return (
              <Reveal
                as="li"
                key={name}
                delay={(i % 5) * 70}
                className="group flex flex-col items-center gap-4 rounded-2xl glass px-4 py-7 text-center transition duration-300 hover:-translate-y-1 hover:border-electric/40 hover:bg-white/[0.05]"
              >
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-electric/15 to-violet/15 text-electric-light ring-1 ring-white/10 transition duration-300 group-hover:scale-110 group-hover:text-white group-hover:ring-violet/50">
                  <Icon size={24} aria-hidden="true" />
                </div>
                <span className="text-sm font-medium text-slate-200">{name}</span>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
