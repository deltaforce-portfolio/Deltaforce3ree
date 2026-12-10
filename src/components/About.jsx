import { Users, Lightbulb, Puzzle, GraduationCap } from 'lucide-react';
import SectionHeading from './SectionHeading.jsx';
import Reveal from './Reveal.jsx';

const values = [
  {
    icon: Users,
    title: 'Teamwork',
    text: 'Three perspectives, one codebase. We plan, build and review together.',
  },
  {
    icon: Lightbulb,
    title: 'Innovation',
    text: 'We like exploring new tools and ideas to find better ways to build.',
  },
  {
    icon: Puzzle,
    title: 'Problem Solving',
    text: 'We break big challenges into clear, solvable pieces — then solve them.',
  },
  {
    icon: GraduationCap,
    title: 'Continuous Learning',
    text: 'Every project teaches us something new, and we bring it to the next one.',
  },
];

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section">
      <div className="container-x grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading eyebrow="About Us" title="Who We Are" id="about-title" align="left" />
          <Reveal delay={100} className="-mt-6 space-y-5 text-base leading-relaxed text-slate-400 sm:text-lg">
            <p>
              <span className="font-semibold text-white">Deltaforce3ree</span> is a team of three developers who enjoy
              building creative, functional, and user-friendly digital solutions.
            </p>
            <p>
              Like the three points of a delta, each of us brings something different — and together we form
              something stronger. We care about clean code, thoughtful design, and products that feel good to use.
            </p>
          </Reveal>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2">
          {values.map(({ icon: Icon, title, text }, i) => (
            <Reveal
              as="li"
              key={title}
              delay={i * 90}
              className="group rounded-2xl glass p-6 transition duration-300 hover:-translate-y-1 hover:border-electric/40 hover:bg-white/[0.05]"
            >
              <div className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-electric/20 to-violet/20 text-electric-light ring-1 ring-white/10 transition group-hover:text-white">
                <Icon size={20} aria-hidden="true" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{title}</h3>
              <p className="text-sm leading-relaxed text-slate-400">{text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
