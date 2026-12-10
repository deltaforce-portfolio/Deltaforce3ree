import { Users, Lightbulb, Puzzle, GraduationCap } from 'lucide-react';
import SectionHeading from '../SectionHeading/SectionHeading.jsx';
import Reveal from '../Reveal/Reveal.jsx';
import CodeCard from '../CodeCard/CodeCard.jsx';
import './About.css';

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
      <div className="container-x">
        <SectionHeading index="01" eyebrow="About" title="Who We Are" id="about-title">
          Deltaforce3ree is a team of three developers who enjoy building creative, functional, and user-friendly
          digital solutions.
        </SectionHeading>

        <div className="about__body">
          <Reveal className="about__statement">
            <p>
              Like the three points of a delta, each of us brings something different — and together we form{' '}
              <span className="highlight">something stronger.</span> We care about clean code, thoughtful design, and
              products that feel good to use.
            </p>
          </Reveal>
          <Reveal delay={120} className="about__code">
            <CodeCard />
          </Reveal>

          <ul className="about__values">
            {values.map(({ icon: Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={i * 80} className="value-item">
                <div className="value-item__head">
                  <span className="label">0{i + 1}</span>
                  <Icon size={20} strokeWidth={1.5} className="value-item__icon" aria-hidden="true" />
                </div>
                <h3 className="value-item__title">{title}</h3>
                <p className="value-item__text">{text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
