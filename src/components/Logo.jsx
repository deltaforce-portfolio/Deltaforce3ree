export default function Logo({ className = '' }) {
  return (
    <a
      href="#home"
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="Deltaforce3ree — back to top"
    >
      <svg viewBox="0 0 32 32" className="h-8 w-8 transition-transform duration-500 group-hover:rotate-[120deg]" aria-hidden="true">
        <defs>
          <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <path d="M16 4 29 27H3Z" fill="none" stroke="url(#logo-g)" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="16" cy="4" r="2.4" fill="#60a5fa" />
        <circle cx="29" cy="27" r="2.4" fill="#c084fc" />
        <circle cx="3" cy="27" r="2.4" fill="#818cf8" />
      </svg>
      <span className="font-display text-base font-bold tracking-[0.18em] text-white sm:text-lg">
        DELTAFORCE<span className="text-gradient">3</span>REE
      </span>
    </a>
  );
}
