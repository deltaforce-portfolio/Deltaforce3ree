import { ArrowRight, ChevronDown, Users } from 'lucide-react';
import HeroBackground from './HeroBackground.jsx';
import { team } from '../data/content.js';

export default function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-24 pb-16"
    >
      <HeroBackground />

      <div className="container-x relative text-center">
        <div className="reveal is-visible mx-auto mb-8 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 font-mono text-xs text-slate-300">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric-light opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-electric-light" />
          </span>
          3 developers · 1 team
        </div>

        <h1
          id="hero-title"
          className="mx-auto max-w-4xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl md:text-7xl"
        >
          Three Minds. One Vision.{' '}
          <span className="text-gradient">Infinite Possibilities.</span>
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
          We are <span className="font-semibold text-white">Deltaforce3ree</span> — a team of three developers
          building modern digital experiences through creativity, technology, and collaboration.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a href="#projects" className="btn-primary group w-full sm:w-auto">
            Explore Our Work
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </a>
          <a href="#team" className="btn-ghost w-full sm:w-auto">
            <Users size={16} aria-hidden="true" />
            Meet the Team
          </a>
        </div>

        <ul className="mt-14 flex items-center justify-center gap-3 font-mono text-xs text-slate-500" aria-label="Team members">
          {team.map((m, i) => (
            <li key={m.name} className="flex items-center gap-3">
              {i > 0 && <span className="h-px w-6 bg-white/15" aria-hidden="true" />}
              {m.name}
            </li>
          ))}
        </ul>
      </div>

      <a
        href="#about"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-slate-500 transition hover:text-white sm:block"
        aria-label="Scroll to About section"
      >
        <ChevronDown className="animate-bounce" size={22} />
      </a>
    </section>
  );
}
