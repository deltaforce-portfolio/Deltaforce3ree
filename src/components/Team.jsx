import SectionHeading from './SectionHeading.jsx';
import TeamCard from './TeamCard.jsx';
import { team } from '../data/content.js';

export default function Team() {
  return (
    <section id="team" aria-labelledby="team-title" className="section">
      <div className="container-x">
        <SectionHeading eyebrow="Our Team" title="Three developers. One identity." id="team-title">
          Different strengths, shared standards. Meet the people behind Deltaforce3ree.
        </SectionHeading>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {team.map((member, i) => (
            <TeamCard key={member.name} member={member} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
