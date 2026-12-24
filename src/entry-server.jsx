// Build-time entry: renders the page to static HTML (see scripts/prerender.mjs).
// Visitors get real content in the first response; React then hydrates it in the browser.
import { StrictMode } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import App from './App.jsx';
import NotFound from './components/NotFound/NotFound.jsx';
import { systems } from './components/Projects/systems.js';
import { options, parts, projects, sections, services, signoff, site, stages, team, teamSocials } from './data/content.js';
import { documents } from './data/documents.js';
import { isRealUrl } from './utils/links.js';

/**
 * Things that belong together in the two files of src/data. Stops the build with the reason, not with a broken
 * page, or with a page that promises twelve documents and shows eleven.
 */
function checkContent() {
  const known = new Set(documents.map(({ no }) => no));
  const rules = [
    ['team needs three people, one for each corner of the triangle', team.length === 3],
    ['the site promises twelve documents (documents.js)', documents.length === 12],
    ['the last section has to be the end of the page, "changes"', sections.at(-1).id === 'changes'],
    ['a stage names a document that does not exist', stages.every((stage) => stage.documents.every((no) => known.has(no)))],
    ['every project needs its layers in Projects/systems.js', projects.every(({ id }) => systems[id])],
    ['a service uses a part that does not exist', services.every((service) => service.parts.every((id) => parts.some((part) => part.id === id)))],
    ['every kind of work needs all three of the team', signoff.every(({ order }) => new Set(order).size === 3)],
    ['three ways to start', options.length === 3],
  ];
  const broken = rules.filter(([, fine]) => !fine).map(([rule]) => rule);
  if (broken.length) throw new Error(`src/data: ${broken.join('; ')}.`);
}

export function render() {
  checkContent();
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
