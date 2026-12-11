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
```

## Editing content
All text, links, team details, projects and skills live in **`src/data/content.js`**.
Everything there is placeholder content — replace it with your own.

- **Photos:** add images to `public/` (e.g. `public/team/praveen.webp`) and set `image: '/team/praveen.webp'`. Use WebP/AVIF: portraits at 4:5 (about 800×1000; they show in greyscale and turn colour on hover) and real project screenshots at 1280×800.
- **Social links:** replace the `'#'` values. Real URLs automatically open in a new tab.
- **Contact form:** set `site.formEndpoint` to a form backend URL (e.g. Formspree). Until then, the form validates input and shows a confirmation, but **does not send anything**.

## Team portraits (0/1 art)
The team cards show animated portraits made of 0s and 1s. They start as all 0s, reveal top-to-bottom when
scrolled into view, and the digits move away from the cursor. The art is generated with Pillow:

```bash
pip install pillow
python scripts/member_art.py                                  # initials (default)
python scripts/member_art.py --photo hemanth=photos/hemanth.jpg # turn a real photo into character art
```

This writes `src/data/memberArt.json` (used by `<BinaryPortrait>`), static `public/team/<name>.webp` previews
and, for members with a photo, `public/team/<name>-photo.webp` (an optimised copy shown by the card's
"View photo" toggle). Keep the original photos in `photos/`, outside `public/`, so they aren't shipped.
Each run regenerates all three members, so pass `--photo` for everyone who has one. Update `imageAlt`
in `content.js` to describe the image. Current portraits:

```bash
python scripts/member_art.py --photo praveen=photos/praveen.JPG --photo hemanth=photos/Hemanth.png --photo navaneeth=photos/navaneeth.JPG
```

Each cell is a symbol, letter or number on the paper background, picked from `GLYPH_RAMP` by how dark
that spot of the photo is: heavy glyphs (`@ W M # 8 &`) for hair and beard, mid ones (`X K A 9 b d`) for
shading, thin marks (`~ : - .`) for light areas. A higher `PHOTO_GAMMA` puts heavier glyphs on the faces;
`PHOTO_CONTRAST` sets the brightness range used. Keep `GLYPH_RAMP` in sync with `BinaryPortrait.jsx`. If a face sits off-centre or too
small, adjust `PHOTO_FRAMING` in the script; `GRID_COLS` sets how fine the grid is.

## Contact section
A compact panel, no form: visitors email the team inbox directly. The address is `site.email` in
`src/data/content.js` (currently **deltaforce3ree@gmail.com**), shown with **Email us** and
**Copy email** buttons plus the social links.

## Deploying (GitHub Pages)
The site is published to **https://deltaforce-portfolio.github.io/Deltaforce3ree/** by
`.github/workflows/deploy.yml`, which runs `npm run build` and uploads `dist/` on every push to `main`.
Never upload the raw source; Pages must serve the built `dist/` output.

One-time setup: repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The base path `/Deltaforce3ree/` is set in `vite.config.js`. Files from `public/` used in code must be
prefixed with `import.meta.env.BASE_URL` (see `src/data/content.js`). To host at a domain root instead
(Vercel, Netlify, custom domain), build with `BASE_PATH=/ npm run build`. Locally, `npm run preview`
serves at `http://localhost:4173/Deltaforce3ree/`.

## Performance & Lighthouse
- `npm run build` pre-renders the page to static HTML (`src/entry-server.jsx` + `scripts/prerender.mjs`),
  so content appears before any JavaScript runs; React then hydrates it (`src/main.jsx`). Anything that
  touches `window`/`document` must stay inside `useEffect` or event handlers.
- Google Fonts load without blocking the first paint; the portrait canvases only draw near the viewport.
- To check the score: `npm run build && npm run preview`, open the site in Chrome or Edge, then
  DevTools → Lighthouse → Analyze page load (try both Mobile and Desktop).

## Structure
```
src/
  data/content.js          ← all editable content
  hooks/useReveal.js       ← subtle scroll-reveal (IntersectionObserver)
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
