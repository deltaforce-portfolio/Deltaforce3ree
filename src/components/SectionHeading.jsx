import Reveal from './Reveal.jsx';

export default function SectionHeading({ eyebrow, title, children, id, align = 'center' }) {
  const alignment = align === 'center' ? 'mx-auto text-center' : 'text-left';
  return (
    <Reveal className={`mb-14 max-w-2xl ${alignment}`}>
      <p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-electric-light">
        <span aria-hidden="true">// </span>
        {eyebrow}
      </p>
      <h2 id={id} className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
        {title}
      </h2>
      {children && <p className="mt-5 text-base leading-relaxed text-slate-400 sm:text-lg">{children}</p>}
    </Reveal>
  );
}
