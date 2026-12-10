import Logo from './Logo.jsx';
import { SocialLink } from './BrandIcons.jsx';
import { navLinks, site, teamSocials } from '../data/content.js';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-14">
      <div className="container-x">
        <div className="flex flex-col items-center gap-10 md:flex-row md:items-start md:justify-between">
          <div className="text-center md:text-left">
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-slate-500">Three minds. One vision. Infinite possibilities.</p>
          </div>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-3">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-sm text-slate-400 transition hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex gap-3">
            <SocialLink platform="github" href={teamSocials.github} owner={site.shortName} />
            <SocialLink platform="linkedin" href={teamSocials.linkedin} owner={site.shortName} />
            <SocialLink platform="instagram" href={teamSocials.instagram} owner={site.shortName} />
          </div>
        </div>

        <p className="mt-12 border-t border-white/[0.06] pt-8 text-center text-xs text-slate-500">
          © {site.year} {site.shortName}. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
