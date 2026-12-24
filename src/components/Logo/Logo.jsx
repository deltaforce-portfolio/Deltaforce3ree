export const THREE =
  'M25.6 31.6C26.8 28.7 29.1 27.4 32 27.4 35.6 27.4 38 29.5 38 32.6 38 35.7 35.7 37.8 31.8 37.8 36.1 37.8 38.8 40.2 38.8 43.7 38.8 47.4 35.9 49.7 32 49.7 28.7 49.7 26.2 48.2 25 45.1';

/** A delta with a 3 in it: the third change, and our name. Same shapes as public/favicon.svg. */
export default function Logo({ className = '' }) {
  return (
    <svg viewBox="0 0 64 60" className={`logo ${className}`} aria-hidden="true">
      <path d="M32 5 60 55H4Z" fill="var(--color-ink)" stroke="var(--color-ink)" strokeWidth="6" strokeLinejoin="round" />
      <path
        d={THREE}
        fill="none"
        stroke="var(--color-mark)"
        strokeWidth="5.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
