// Build-time entry: renders the page to static HTML (see scripts/prerender.mjs).
// Visitors get real content in the first response; React then hydrates it in the browser.
import { StrictMode } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App from './App.jsx';
import NotFound from './components/NotFound/NotFound.jsx';
import { faqs, navLinks, projects, services, site, team, teamSocials, workflow } from './data/content.js';
import { isRealUrl } from './utils/links.js';

/** Some drawings need a fixed number of things. Stops the build with the reason, not a broken page. */
function checkCounts() {
  const needed = [
    ['navLinks', navLinks.length, 9],
    ['team', team.length, 3],
    ['services', services.length, 4],
    ['projects', projects.length, 3],
    ['workflow', workflow.length, 4],
    ['faqs', Math.min(faqs.length, 6), 6], // more than six is fine
  ];
  const wrong = needed.filter(([, count, right]) => count !== right);
  if (!wrong.length) return;
  const list = wrong.map(([name, count, right]) => `${name} has ${count} and needs ${right}`).join('; ');
  throw new Error(`src/data/content.js: ${list}. See "How many" in README.md.`);
}

export function render() {
  checkCounts();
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
