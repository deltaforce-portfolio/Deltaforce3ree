import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { team } from '../../data/content.js';
import DeltaArt from '../DeltaArt/DeltaArt.jsx';
import './Hero.css';

export default function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="hero">
      <div className="container-x hero__inner">
        <div className="hero__meta">
          <p className="hero__meta-item label">
            <span className="hero__meta-dot" aria-hidden="true" />
            Independent digital studio
          </p>
          <p className="label">Team of three — {team.map((m) => m.name).join(', ')}</p>
          <p className="label sm:text-right">Open to collaborations</p>
        </div>

        <div className="hero__stage">
          <h1 id="hero-title" className="hero__title">
            <span className="hero__line">Three Minds.</span>
            <span className="hero__line hero__line--indent">One Vision.</span>
            <span className="hero__line">Infinite </span>
            <span className="hero__line">
              <span className="highlight">Possibilities.</span>
            </span>
          </h1>
          <div className="hero__art">
            <DeltaArt />
          </div>
        </div>

        <div className="hero__bottom">
          <p className="hero__subtitle">
            We are <strong>Deltaforce3ree</strong> — a team of three developers building modern digital experiences
            through creativity, technology, and collaboration.
          </p>
          <div className="hero__actions">
            <a href="#projects" className="btn-primary">
              Explore Our Work
              <ArrowDownRight size={16} aria-hidden="true" />
            </a>
            <a href="#team" className="btn-ghost">
              Meet the Team
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
