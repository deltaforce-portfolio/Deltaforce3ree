import { ArrowUpRight } from 'lucide-react';
import Logo from '../Logo/Logo.jsx';
import { SocialLink } from '../BrandIcons/BrandIcons.jsx';
import { navLinks, site, team, teamSocials } from '../../data/content.js';
import './Footer.css';

const isReal = (url) => url && url !== '#';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container-x">
        <div className="footer__top">
          <div className="footer__intro">
            <Logo tone="dark" />
            <p className="footer__tagline">
              Three minds. One vision. Infinite possibilities. An independent studio of three developers.
            </p>
            <div className="footer__socials">
              <SocialLink platform="github" href={teamSocials.github} owner={site.shortName} tone="dark" />
              <SocialLink platform="linkedin" href={teamSocials.linkedin} owner={site.shortName} tone="dark" />
              <SocialLink platform="instagram" href={teamSocials.instagram} owner={site.shortName} tone="dark" />
            </div>
          </div>

          <nav aria-label="Footer" className="lg:col-span-2 lg:col-start-7">
            <h2 className="footer__heading">Index</h2>
            <ul className="footer__list">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="footer__link">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <h2 className="footer__heading">The Team</h2>
            <ul className="footer__list">
              {team.map((m) => {
                const href = m.socials.portfolio || m.socials.github;
                return (
                  <li key={m.name}>
                    <a
                      href={href || '#'}
                      {...(isReal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="footer__link"
                    >
                      {m.name}
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="footer__heading">Start a project</h2>
            <a href="#contact" className="footer__link">
              Get in touch
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>
        </div>

        <p className="footer__wordmark" aria-hidden="true">
          DELTAFORCE<span className="footer__wordmark-accent">3</span>REE
        </p>

        <div className="footer__bottom">
          <p>
            © {site.year} {site.shortName}. All Rights Reserved.
          </p>
          <p>Built with React &amp; Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}
