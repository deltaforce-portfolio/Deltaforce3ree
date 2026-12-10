import './Logo.css';

export default function Logo({ tone = 'light', className = '' }) {
  return (
    <a
      href="#home"
      className={`logo ${tone === 'dark' ? 'logo--dark' : ''} ${className}`}
      aria-label="Deltaforce3ree — back to top"
    >
      <span className="logo__mark" aria-hidden="true">
        <svg viewBox="0 0 16 16">
          <path d="M8 2 14.5 13.5h-13Z" />
        </svg>
      </span>
      <span className="logo__text">DELTAFORCE3REE</span>
    </a>
  );
}
