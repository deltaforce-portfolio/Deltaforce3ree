// Build-time entry: renders the page to static HTML (see scripts/prerender.mjs).
// Visitors get real content in the first response; React then hydrates it in the browser.
import { StrictMode } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App from './App.jsx';
import NotFound from './components/NotFound/NotFound.jsx';
import { site, team, teamSocials } from './data/content.js';
import { isRealUrl } from './utils/links.js';

export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

export function renderNotFound() {
  return renderToStaticMarkup(<NotFound />);
}

const realUrls = (links) => Object.values(links).filter(isRealUrl);

/** schema.org description of the team, so search engines can link the site to its members. */
export const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.shortName,
  url: __SITE_URL__,
  logo: `${__SITE_URL__}icon-512.png`,
  email: site.email,
  sameAs: realUrls(teamSocials),
  member: team.map(({ name, role, socials }) => ({
    '@type': 'Person',
    name,
    jobTitle: role,
    sameAs: realUrls(socials),
  })),
};
