import { useRef } from 'react';
import { Globe } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../BrandIcons/BrandIcons.jsx';
import WhatsappButton from '../WhatsappButton/WhatsappButton.jsx';
import useSeen from '../../hooks/useSeen.js';
import { scenes } from '../../styles/scenes.js';
import { useStyle } from '../../styles/style.js';
import { navLinks, site, team } from '../../data/content.js';
import { isRealUrl, newTabProps } from '../../utils/links.js';
import './Footer.css';

const PROFILES = [
  ['portfolio', 'Portfolio', <Globe key="icon" size={18} aria-hidden="true" />],
  ['github', 'GitHub', <GithubIcon key="icon" />],
  ['linkedin', 'LinkedIn', <LinkedinIcon key="icon" />],
];

/**
 * The page ends with a triangle folding its top corner down, which leaves its three corners side by
 * side. Their angles always add up to 180°, so the bottom of the page is a straight line of us.
 */
export default function Footer() {
  const corners = useRef(null);
  const seen = useSeen(corners, 0.5);
  const { Footnote } = scenes[useStyle().style];

  return (
    <footer className="footer">
      <div className="wrap footer__top">
        <p className="footer__fact">
          Fold the corners of any triangle together and they make a straight line. We line up too.
        </p>
        <nav aria-label="Footer">
          <ul className="footer__links">
            {navLinks.map(({ label, href }) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div ref={corners} className="corners" data-folded={seen || undefined}>
        {team.map(({ id, name, socials }) => (
          <div key={id} className={`corner corner--${id}`}>
            <div>
              <h2>{name}</h2>
              <ul>
                {PROFILES.filter(([key]) => isRealUrl(socials[key])).map(([key, label, icon]) => (
                  <li key={key}>
                    <a href={socials[key]} {...newTabProps}>
                      {icon}
                      <span className="corner__label">{label}</span>
                      <span className="sr-only">
                        {' '}
                        of {name} (opens in a new tab)
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <div className="footer__legal">
        {Footnote && <Footnote />}
        <p>
          © {site.year} {site.shortName}. All rights reserved.
        </p>
      </div>
      <WhatsappButton />
    </footer>
  );
}
