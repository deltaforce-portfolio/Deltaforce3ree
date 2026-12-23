# Deltaforce3ree — Team Portfolio

React + Vite + Tailwind CSS v4 + Lucide icons.

**Design system** (see `src/index.css`): Experimental + Premium Minimal — paper background `#E9E7DF`, ink `#171717`,
one accent `#D6FF3F`, Space Grotesk / Inter / IBM Plex Mono, thin borders, rectangular buttons, no gradients or heavy shadows.
Use `.highlight` for the lime marker, `.label` for mono labels, `.btn-primary` / `.btn-ghost` / `.btn-lime` for buttons.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in /dist (pre-rendered HTML, see below)
npm run preview  # preview the production build
npm run lint     # ESLint (also runs in CI)
```

## Editing content
All text, links, team details, projects and skills live in **`src/data/content.js`**.
Navaneeth's intro is still a stand-in — replace it with one they've written.

- **Photos:** add images to `public/` (e.g. `public/team/praveen.webp`) and set `image: '/team/praveen.webp'`. Use WebP/AVIF: portraits at 4:5 (about 800×1000; they show in greyscale and turn colour on hover) and real project screenshots at 1280×800.
- **Links:** replace the `'#'` values. Real URLs automatically open in a new tab; links left as `'#'` or `''`
  (team socials, a project's `link` / `code`) are not shown.
- **Page title, description and link previews:** in `index.html`. The preview image is `public/og-image.png`;
  edit `scripts/og-image.html` and re-export it with the command at the top of that file.

## Team portraits (0/1 art)
The team cards show animated portraits made of 0s and 1s. They start as all 0s, reveal top-to-bottom when
scrolled into view, and the digits move away from the cursor. The art is generated with Pillow:

```bash
pip install pillow
python scripts/member_art.py                                  # initials (default)
python scripts/member_art.py --photo hemanth=photos/hemanth.webp # turn a real photo into character art
```

This writes `src/data/memberArt.json` (used by `<BinaryPortrait>`), static `public/team/<name>.webp` previews
and, for members with a photo, `public/team/<name>-photo.webp` (an optimised copy shown by the card's
"View photo" toggle). Keep the original photos in `photos/`, outside `public/`, so they aren't shipped.
Each run regenerates all three members, so pass `--photo` for everyone who has one. Update `imageAlt`
in `content.js` to describe the image. Current portraits:

```bash
python scripts/member_art.py --photo praveen=photos/praveen.webp --photo hemanth=photos/hemanth.webp --photo navaneeth=photos/navaneeth.webp
```

Each cell is a symbol, letter or number on the paper background, picked from `GLYPH_RAMP` by how dark
that spot of the photo is: heavy glyphs (`@ W M # 8 &`) for hair and beard, mid ones (`X K A 9 b d`) for
shading, thin marks (`~ : - .`) for light areas. A higher `PHOTO_GAMMA` puts heavier glyphs on the faces;
`PHOTO_CONTRAST` sets the brightness range used. Keep `GLYPH_RAMP` in sync with `BinaryPortrait.jsx`. If a face sits off-centre or too
small, adjust `PHOTO_FRAMING` in the script; `GRID_COLS` sets how fine the grid is.

## Contact section, enquiry form and WhatsApp
- The email address and WhatsApp number are `site.email` and `site.whatsapp` in `src/data/content.js`.
- The enquiry form writes the client's answers into a WhatsApp message or an email, which they send from
  their own app. The site itself sends and stores nothing, so there is no form service to set up. The message
  wording is in `src/utils/enquiry.js`; the budget and timeline choices are `enquiryOptions` in `content.js`.
- The floating WhatsApp button is on every screen except the Contact section, which has its own.

## FAQ
Questions and answers are `faqs` in `src/data/content.js`.

## Hero artwork
The triangle is written in code, one language per member: Python (Praveen), React (Hemanth), HTML and CSS
(Navaneeth). The snippets and shades are `FACES` in `src/components/DeltaArt/deltaCode.js`; whole snippets are
packed into each row. It is drawn on the same animated canvas as the team portraits. `COLS` / `ROWS` in
`DeltaArt.jsx` set the size of the characters.

## Deploying (GitHub Pages)
The site is published to **https://deltaforce-portfolio.github.io/Deltaforce3ree/** by
`.github/workflows/deploy.yml`, which runs `npm run build` and uploads `dist/` on every push to `main`.
Never upload the raw source; Pages must serve the built `dist/` output.

One-time setup: repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The base path `/Deltaforce3ree/` is set in `vite.config.js`. Files from `public/` used in code must be
prefixed with `import.meta.env.BASE_URL` (see `src/data/content.js`). To host at a domain root instead
(Vercel, Netlify, custom domain), build with `BASE_PATH=/ SITE_ORIGIN=https://your-domain npm run build`
(`SITE_ORIGIN` is used for the canonical URL and link previews). Locally, `npm run preview`
serves at `http://localhost:4173/Deltaforce3ree/`.

Pull requests are linted and built by `.github/workflows/ci.yml`; Dependabot opens a monthly update PR.

## Security
Builds include a Content-Security-Policy `<meta>` tag that only allows the site's own files. Before adding
anything external (analytics, an embedded map, a form backend), add its host to `csp` in `vite.config.js`,
otherwise the browser blocks it. The dev server doesn't apply the policy, so check with `npm run preview`.

## Performance & Lighthouse
- `npm run build` pre-renders the page to static HTML (`src/entry-server.jsx` + `scripts/prerender.mjs`),
  so content appears before any JavaScript runs; React then hydrates it (`src/main.jsx`). Anything that
  touches `window`/`document` must stay inside `useEffect` or event handlers.
- `404.html` is generated at the same time from `src/components/NotFound/NotFound.jsx`.
- Fonts are self-hosted (`src/fonts.css`) and preloaded; the portrait canvases only draw near the viewport.
- To check the score: `npm run build && npm run preview`, open the site in Chrome or Edge, then
  DevTools → Lighthouse → Analyze page load (try both Mobile and Desktop).

## Structure
```
src/
  data/content.js          ← all editable content
  fonts.css                ← self-hosted fonts
  hooks/useReveal.js       ← subtle scroll-reveal (IntersectionObserver)
  utils/links.js           ← placeholder-link check, new-tab attributes
  components/
    Navbar/
      Navbar.jsx           ← markup + behaviour
      Navbar.css           ← styles for this component only
    Hero/ About/ Team/ ... ← every component follows the same pattern
  index.css                ← global: theme tokens, base styles, shared utilities
```

### Component CSS
Each component imports its own stylesheet (`import './Navbar.css'`). Component CSS files start with
`@reference "../../index.css";` so they can use Tailwind's `@apply` with the project's colours and fonts,
and wrap their rules in `@layer components` so one-off utility classes in the JSX can still override them.
Keep `import './index.css'` first in `main.jsx` — it defines the layer order the component styles rely on.
