import { execSync } from 'node:child_process';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages serves this repo at https://deltaforce-portfolio.github.io/Deltaforce3ree/,
// so every asset URL needs that prefix. For a host that serves from the domain root
// (Vercel, Netlify, a custom domain), build with BASE_PATH=/ and SITE_ORIGIN=https://your-domain.
const base = process.env.BASE_PATH || '/Deltaforce3ree/';
const origin = process.env.SITE_ORIGIN || 'https://deltaforce-portfolio.github.io';
const siteUrl = new URL(base, origin).href;

// GitHub Pages can't send security headers, so the policy ships as a <meta> tag. Everything the
// site loads is its own; add a host here before embedding anything external (analytics, forms...).
const csp = [
  "default-src 'self'",
  "style-src-attr 'unsafe-inline'", // style="..." in the pre-rendered HTML: colours and positions
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const PRELOAD_FONTS = /jetbrains-mono-.*\.woff2$/;

const today = new Date();

/** The Git commit the page is built from: GitHub names it, on your own computer Git does. */
function revision() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return ''; // a copy without its history: the page then shows only the date
  }
}

/** Fills %SITE_URL% in index.html, before Vite looks for asset URLs in it. */
const fillSiteUrl = {
  name: 'fill-site-url',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replaceAll('%SITE_URL%', siteUrl),
  },
};

/** Adds the CSP and the font preloads. Builds only: the dev server's hot reload needs inline scripts. */
const buildHeadTags = {
  name: 'build-head-tags',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(_html, { bundle }) {
      const fonts = Object.keys(bundle).filter((file) => PRELOAD_FONTS.test(file));
      return [
        { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
        ...fonts.map((file) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: base + file, crossorigin: '' },
          injectTo: 'head',
        })),
      ];
    },
  },
};

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), fillSiteUrl, buildHeadTags],
  // The ngrok tunnel used to share the local dev server
  server: { allowedHosts: ['subarctic-mustang-superhero.ngrok-free.dev'] },
  define: {
    __SITE_URL__: JSON.stringify(siteUrl),
    // Fixed at build time so the pre-rendered HTML and the browser always agree
    __BUILD_YEAR__: today.getFullYear(),
    __BUILD_DATE__: JSON.stringify(
      today.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }),
    ),
    __REVISION__: JSON.stringify(revision()),
  },
});
