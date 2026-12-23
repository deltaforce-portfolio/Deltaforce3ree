// Inserts the server-rendered page into dist/index.html so content shows before any JS runs,
// and writes dist/404.html, which GitHub Pages serves for unknown URLs.
// Runs after `vite build` and `vite build --ssr` (see the "build" script in package.json).
import { readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const htmlPath = `${root}dist/index.html`;
const ssrDir = `${root}dist-ssr`;

const { render, renderNotFound, structuredData } = await import(pathToFileURL(`${ssrDir}/entry-server.js`).href);
const template = await readFile(htmlPath, 'utf8');

/** Like String.replace, but fails the build if the text isn't there. */
function swap(html, target, replacement) {
  const found = typeof target === 'string' ? html.includes(target) : target.test(html);
  if (!found) throw new Error(`prerender: ${target} not found in dist/index.html`);
  return html.replace(target, () => replacement);
}

const marker = '<div id="root"></div>';
// Escaping "<" keeps the text from ever closing the script tag early
const jsonLd = JSON.stringify(structuredData).replaceAll('<', '\\u003c');

let page = swap(template, marker, `<div id="root">${render()}</div>`);
page = swap(page, '</head>', `  <script type="application/ld+json">${jsonLd}</script>\n  </head>`);
await writeFile(htmlPath, page);

// The 404 page is plain HTML: same styles, no JavaScript, no link-preview tags
let notFound = swap(template, marker, renderNotFound());
notFound = swap(notFound, /<!-- page-meta:start[\s\S]*page-meta:end -->/, '<meta name="robots" content="noindex" />');
notFound = swap(notFound, /<title>.*?<\/title>/, '<title>Page not found — Deltaforce3ree</title>');
notFound = swap(notFound, /\s*<script type="module"[^>]*><\/script>/, '');
await writeFile(`${root}dist/404.html`, notFound);

await rm(ssrDir, { recursive: true, force: true });
console.log('prerender: wrote dist/index.html and dist/404.html');
