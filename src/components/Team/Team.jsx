import SectionHeading from '../SectionHeading/SectionHeading.jsx';
import TeamCard from '../TeamCard/TeamCard.jsx';
import { team } from '../../data/content.js';
import './Team.css';

export default function Team() {
  return (
    <section id="team" aria-labelledby="team-title" className="section">
      <div className="container-x">
        <SectionHeading index="03" eyebrow="Our Team" title="Three developers. One identity." id="team-title">
          Different strengths, shared standards. Meet the people behind Deltaforce3ree.
        </SectionHeading>

        <div className="team__grid">
          {team.map((member, i) => (
            <TeamCard key={member.name} member={member} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
