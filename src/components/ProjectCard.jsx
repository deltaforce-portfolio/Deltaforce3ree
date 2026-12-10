import { ArrowUpRight } from 'lucide-react';
import Reveal from './Reveal.jsx';

const gradients = [
  'from-electric/40 via-indigo-500/20 to-transparent',
  'from-violet/40 via-fuchsia-500/20 to-transparent',
  'from-indigo-500/40 via-electric/20 to-transparent',
];

export default function ProjectCard({ project, index }) {
  const { title, description, tech, image, link } = project;
  const external = link && link !== '#';

  return (
    <Reveal
      as="article"
      delay={index * 120}
      className="group flex flex-col overflow-hidden rounded-3xl glass transition duration-500 hover:-translate-y-2 hover:border-white/15"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-ink-900">
        {image ? (
          <img
            src={image}
            alt={`Screenshot of ${title}`}
            width="640"
            height="400"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          // Lightweight placeholder artwork — replace with a real screenshot via `image`.
          <div className="h-full w-full" role="img" aria-label={`${title} — image placeholder`}>
            <div className={`absolute inset-0 bg-gradient-to-br ${gradients[index % gradients.length]}`} />
            <div className="bg-grid absolute inset-0 opacity-70" />
            <div className="absolute inset-x-8 top-8 bottom-0 rounded-t-xl border border-b-0 border-white/10 bg-ink-950/70 p-4 transition duration-700 group-hover:translate-y-[-6px]">
              <div className="mb-4 flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-white/20" />
                <span className="h-2 w-2 rounded-full bg-white/20" />
                <span className="h-2 w-2 rounded-full bg-white/20" />
              </div>
              <div className="space-y-2">
                <div className="h-2 w-2/3 rounded bg-white/15" />
                <div className="h-2 w-1/2 rounded bg-white/10" />
                <div className="h-2 w-3/4 rounded bg-white/10" />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-7">
        <h3 className="mb-3 text-xl font-bold">{title}</h3>
        <p className="mb-6 text-sm leading-relaxed text-slate-400">{description}</p>
        <ul className="mb-7 flex flex-wrap gap-2" aria-label="Technologies used">
          {tech.map((t) => (
            <li key={t} className="tag">
              {t}
            </li>
          ))}
        </ul>
        <a
          href={link || '#'}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="mt-auto inline-flex items-center gap-1.5 self-start text-sm font-semibold text-white transition hover:text-electric-light"
          aria-label={`View project: ${title}`}
        >
          View Project
          <ArrowUpRight
            size={16}
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </div>
    </Reveal>
  );
}
