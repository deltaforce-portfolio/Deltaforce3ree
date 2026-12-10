import Reveal from './Reveal.jsx';
import { SocialLink } from './BrandIcons.jsx';

const accents = [
  'from-electric to-indigo-500',
  'from-indigo-500 to-violet',
  'from-violet to-fuchsia-500',
];

export default function TeamCard({ member, index }) {
  const { name, role, intro, skills, socials, image } = member;
  const accent = accents[index % accents.length];

  return (
    <Reveal
      as="article"
      delay={index * 120}
      className="group relative flex flex-col rounded-3xl glass p-7 transition duration-500 hover:-translate-y-2 hover:border-white/15 hover:bg-white/[0.05]"
    >
      {/* Hover glow */}
      <div
        className={`pointer-events-none absolute -inset-px -z-10 rounded-3xl bg-gradient-to-br ${accent} opacity-0 blur-2xl transition duration-500 group-hover:opacity-20`}
        aria-hidden="true"
      />

      <div className="mb-6 flex items-center gap-4">
        <div className={`relative h-20 w-20 shrink-0 rounded-2xl bg-gradient-to-br ${accent} p-[2px]`}>
          {image ? (
            <img
              src={image}
              alt={`Portrait of ${name}`}
              width="80"
              height="80"
              loading="lazy"
              decoding="async"
              className="h-full w-full rounded-[14px] object-cover"
            />
          ) : (
            <div
              className="grid h-full w-full place-items-center rounded-[14px] bg-ink-900 font-display text-2xl font-bold text-white"
              role="img"
              aria-label={`${name} — profile photo placeholder`}
            >
              {name.charAt(0)}
            </div>
          )}
        </div>
        <div>
          <span className="font-mono text-[11px] text-slate-500">0{index + 1}</span>
          <h3 className="text-2xl font-bold">{name}</h3>
          <p className="text-sm font-medium text-electric-light">{role}</p>
        </div>
      </div>

      <p className="mb-6 text-sm leading-relaxed text-slate-400">{intro}</p>

      <ul className="mb-7 flex flex-wrap gap-2" aria-label={`${name}'s skills`}>
        {skills.map((s) => (
          <li key={s} className="tag">
            {s}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex gap-2 border-t border-white/[0.06] pt-5">
        <SocialLink platform="github" href={socials.github} owner={name} />
        <SocialLink platform="linkedin" href={socials.linkedin} owner={name} />
      </div>
    </Reveal>
  );
}
