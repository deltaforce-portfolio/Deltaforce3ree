/** Decorative, CSS-only abstract 3D background. Hidden from assistive tech. */
export default function HeroBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Gradient orbs */}
      <div className="absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-electric/25 blur-[120px] animate-float-slow" />
      <div className="absolute -right-32 top-1/4 h-[30rem] w-[30rem] rounded-full bg-violet/25 blur-[120px] animate-float-slower" />
      <div className="absolute bottom-[-12rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-indigo-500/20 blur-[120px] animate-float-slow" />

      {/* Grid */}
      <div className="bg-grid absolute inset-0" />

      {/* Rotating 3D delta */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ perspective: '1100px' }}
      >
        <div className="relative h-[42rem] w-[42rem] max-w-[140vw] animate-spin-3d" style={{ transformStyle: 'preserve-3d' }}>
          <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
            <defs>
              <linearGradient id="hero-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#60a5fa" />
                <stop offset="1" stopColor="#c084fc" />
              </linearGradient>
            </defs>
            <g fill="none" stroke="url(#hero-g)">
              <circle cx="200" cy="200" r="190" strokeOpacity="0.15" strokeWidth="1" />
              <circle cx="200" cy="200" r="150" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="2 8" />
              <path d="M200 30 347 285H53Z" strokeOpacity="0.55" strokeWidth="1.5" />
              <path d="M200 85 300 258H100Z" strokeOpacity="0.3" strokeWidth="1" />
              <path d="M200 140 252 230H148Z" strokeOpacity="0.2" strokeWidth="1" />
            </g>
            <circle cx="200" cy="30" r="5" fill="#60a5fa" className="animate-pulse-soft" />
            <circle cx="347" cy="285" r="5" fill="#c084fc" className="animate-pulse-soft" />
            <circle cx="53" cy="285" r="5" fill="#818cf8" className="animate-pulse-soft" />
          </svg>
        </div>
      </div>

      {/* Fade to page background */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink-950" />
    </div>
  );
}
