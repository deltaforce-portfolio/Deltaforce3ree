# Deltaforce3ree — Team Portfolio

React + Vite + Tailwind CSS v4 + Lucide icons.

## Choose your player
The first visit starts with a question: which of the three of us do you play as? The answer turns the whole site into
that person's style. The three dots in the menu bar ask again, and the browser remembers the answer for the next visit.

| Player | Style | Hero | Process | To discover |
| --- | --- | --- | --- | --- |
| 1 Hemanth | `origami` | A model of three folded sheets that hold each other without glue | One sheet, four folds, and it flies | How fast the page was ready |
| 2 Praveen | `minimal` | The front page of an old newspaper, with 1,176 dots of ink that sort themselves into the triangle | Loose letters that set themselves into a headline | A crossword that your questions fill in, and the one line that is not straight |
| 3 Navaneeth | `comic` | A triangle printed in three inks | A strip of four panels | It never stops talking |
| All three | `common` | Three lamps and their shadows | Rolling triangles | |

**What is the same in every style:** one triangle that takes three things to make, one for each of us. Switch one of us
off and it fails. Also the same: the sections and their order, the portraits, the triangle menu, everybody's own
colour, and nearly all words. The few that change with the drawing beside them are `styles` in `content.js`.

**How it works:** `<html data-style="…">` says which style is on. `src/styles/scenes.js` lists what each style draws
itself (hero, process, extras, the last line of the page); everything else it only dresses up in its own stylesheet.
Those rules are in `@layer styles`, so they win from the components' own. Without a choice, and without JavaScript, the
site is in the common style. `public/style.js` runs before the page is drawn, so returning visitors get their own style
at once; only its own words and drawings wait for React.

## The common idea: three lights
A screen makes every colour from three lights: red, green and blue. Here they are the three of us (Praveen red,
Hemanth green, Navaneeth blue), and in the common style every other colour is two of them added together. Each section
shows something true about threes or triangles that also says something about the team:

| Section | What it shows | Where |
| --- | --- | --- |
| Hero | Three lamps cast three coloured shadows. Drag a lamp, or click it to switch that person off for the whole site | `Hero/Lamps.jsx`, `Lights/` |
| Menu | The nine sections are the nine cells of a triangle, which fills up as you scroll | `Nav/` |
| About | A square gives way when pushed, a triangle holds | `About/` |
| Services | Four pieces make a triangle, and the same four make a square (Dudeney, 1907) | `Services/dissection.js` |
| Team | A circle from each of us runs through wherever you are. Two circles would fit two spots, three fit only one: that is how phone masts find a phone | `Team/circles.js` |
| Projects | A billboard of three-sided slats, one side per project | `Projects/` |
| Process | Rounded triangles roll without bumping what rides on them | `Process/reuleaux.js` |
| Skills | A bridge of triangles. Each beam shows the force it really carries | `Skills/truss.js` |
| FAQ | A folded paper hexagon that turns inside out | `Faq/flexagon.js` |
| Contact | Your message, shone from three lamps that meet when nothing is missing | `EnquiryForm/` |
| Footer | The three corners of a triangle always make a straight line | `Footer/` |

Colours, fonts (Anybody, Onest, IBM Plex Mono) and the shared classes `.wrap`, `.section`, `.title`, `.lead`,
`.btn` and `.link` are in `src/index.css`. The common style is flat colour and square corners. Visitors who ask
their device for less motion get still versions, in every style.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in /dist (pre-rendered HTML, see below)
npm run preview  # preview the production build
npm run lint     # ESLint (also runs in CI)
npm test         # opens the built site in Chrome and checks it (also runs in CI, see "Tests")
```

## Editing content
All text, links, team details, projects and skills live in **`src/data/content.js`**. The players' special powers,
weaknesses and likes are `players`; the words of each style are `styles`.
Navaneeth's intro is still a stand-in — replace it with one they've written.

- **How many:** some drawings need a fixed number of things: 9 menu links, 4 services, 3 projects, 4 process steps
  and 6 questions. Change the words freely, but keep the number (extra questions still show in the list). With a
  wrong number the build stops and says which list it is. The bridge takes any number of skills (`bridge`, from
  the screen to the data).
- **Photos:** team photos and portraits are explained below. Billboard pictures are 1600×1000 WebP files in
  `public/projects/`, made with `scripts/posters.html`; the steps are at the top of that file.
- **Links:** replace the `'#'` values. Real URLs automatically open in a new tab; links left as `'#'` or `''`
  (team socials, a project's `link` / `code`) are not shown.
- **Page title, description and link previews:** in `index.html`. The preview image is `public/og-image.png`;
  edit `scripts/og-image.html` and re-export it with the command at the top of that file.

## Screen sizes
The site fits everything from a folded phone (280 px wide) to an ultrawide monitor. When you add something:

- **Text and spacing** are in `rem`, not `px`, so the page also grows with the visitor's own text size. From
  2200 px wide the whole layout scales up (`src/index.css`).
- **Hero** has three layouts: wide, upright (triangle on top) and low (phones held sideways). **Team** has four:
  one column, words beside the portrait, two columns, and the headline in the middle.
- **`@variant short { … }`** is for phones held sideways.
- **`@variant hover { … }`** is for hover effects. It leaves out touch screens, where they would stick after a tap.
  `@variant aimed { … }` is the same plus keyboard focus.
- **Notches and home bars:** colours run on underneath them, content doesn't. `--gutter`, `--status-bar` and
  `--home-bar` already include them, so use those for anything at the edge of the screen.
- **Paper and high contrast** have their own styles: `src/print.css`, and `forced-colors` in `src/index.css`. On paper
  the site looks the same whoever you play as.
- **Every style** has to fit every screen: after a change to a component, look at it in all four.

## Tests
`npm test` builds the site and opens it in the Chrome on your computer. In all four styles it checks fourteen screen
sizes (no text off the screen, main button visible right away, whole menu visible, last corner folded at the end, no
errors), accessibility (axe), the menu, switching one of us off, and the enquiry form (`tests/site.spec.js`). It also
goes through the opening screen: every choice, the keys, coming back later (`tests/select.spec.js`), and makes sure
everything can be read without JavaScript. `npx playwright test -g comic` runs only what has "comic" in its name. Close
`npm run preview` first: Vite allows only one preview at a time.

## Team portraits (0/1 art)
The team section shows animated portraits made of 0s and 1s. They start as all 0s, reveal top-to-bottom when
scrolled into view, and the digits move away from the cursor. The art is generated with Pillow:

```bash
pip install pillow
python scripts/member_art.py                                  # initials (default)
python scripts/member_art.py --photo hemanth=photos/hemanth.webp # turn a real photo into character art
```

This writes `src/data/memberArt.json` (used by `<BinaryPortrait>`), static `public/team/<name>.webp` previews
and, for members with a photo, `public/team/<name>-photo.webp` (an optimised copy shown by the
"View photo" button). Keep the original photos in `photos/`, outside `public/`, so they aren't shipped.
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
- The WhatsApp button in the corner is on every screen except the Contact section, which has its own. It also
  steps aside while it would cover other buttons (`src/hooks/useCovering.js`).

## FAQ
Questions and answers are `faqs` in `src/data/content.js`. `short` is the word printed on the paper.

## Icons
The logo is drawn in `public/favicon.svg`. `python scripts/favicons.py` makes the other sizes from the same shapes.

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

Pull requests are linted, built and tested by `.github/workflows/ci.yml`; Dependabot opens a monthly update PR.

## Security
Builds include a Content-Security-Policy `<meta>` tag that only allows the site's own files. Before adding
anything external (analytics, an embedded map, a form backend), add its host to `csp` in `vite.config.js`,
otherwise the browser blocks it. The dev server doesn't apply the policy, so check with `npm run preview`.

## Performance & Lighthouse
- `npm run build` pre-renders the page to static HTML (`src/entry-server.jsx` + `scripts/prerender.mjs`),
  so content appears before any JavaScript runs; React then hydrates it (`src/main.jsx`). Anything that
  touches `window`/`document` must stay inside `useEffect` or event handlers.
- `404.html` is generated at the same time from `src/components/NotFound/NotFound.jsx`, and so is `sitemap.xml`.
- If one section breaks in somebody's browser, only that section disappears (`ErrorBoundary.jsx`, used in `App.jsx`).
- Fonts are self-hosted (`src/fonts.css`) and preloaded; the portrait canvases only draw near the viewport.
- To check the score: `npm run build && npm run preview`, open the site in Chrome or Edge, then
  DevTools → Lighthouse → Analyze page load (try both Mobile and Desktop).

## Structure
```
src/
  data/content.js          ← all editable content
  data/memberArt.json      ← the team portraits (generated)
  index.css                ← global: colours, fonts, base styles, shared classes
  fonts.css                ← self-hosted fonts
  print.css                ← what the page looks like on paper
  styles/
    style.js               ← which style is on, and changing it
    scenes.js              ← what each style draws itself
    origami/ minimal/ comic/ common/ ← a style: its stylesheet and its drawings
  hooks/useSeen.js         ← true once an element has been on screen
  hooks/useCovering.js     ← lets the WhatsApp button step aside
  utils/motion.js          ← animation helper that respects "reduce motion"
  utils/enquiry.js         ← wording of the WhatsApp and email messages
  utils/links.js           ← placeholder-link check, new-tab attributes
  components/
    Select/                ← the opening screen
    Nav/
      Nav.jsx              ← markup + behaviour
      Nav.css              ← styles for this component only
    Skills/
      truss.js             ← the maths behind a drawing sits next to it
    ...                    ← every component follows the same pattern
public/style.js            ← puts the visitor's style back before the page is drawn
tests/                     ← the checks behind `npm test`
```

### Component CSS
Each component imports its own stylesheet (`import './Nav.css'`). Component CSS files start with
`@reference "../../index.css";` so they can use Tailwind's `@apply` with the project's colours and fonts,
and wrap their rules in `@layer components` so one-off utility classes in the JSX can still override them.
Keep `import './index.css'` first in `main.jsx` — it defines the layer order the component styles rely on.
