# Deltaforce3ree — Team Portfolio

React + Vite + Tailwind CSS v4.

## The idea: everything is written
Everything on this page is written, the pictures too. One typeface in which every character is equally wide, one grid
of rows, frames and trees like in a program without windows. Praveen is red, Hemanth green, Navaneeth blue, and
yellow is the cursor: where you are, what is chosen, what to press next.

Each section takes one real idea from programming and uses it to say something true about working with us:

| Section | File on the page | What it shows | Where |
| --- | --- | --- | --- |
| Hero | `main.js` | The red, green and blue triangle every graphics programmer draws first, with one of us at each corner. Its text is its own source code. Pull a corner and the numbers in the code follow | `Hero/`, `Triangle/` |
| Promises | `promises.diff` | The usual promises and ours, as the lines that go and the lines that stay | `Promises/` |
| Services | `stack/` | What a product is made of, layer by layer, and which layers each service needs. One Pay button goes through all of them | `Services/` |
| Documents | `docs/` | The twelve documents every project gets. The samples are the real ones of this page | `Documents/`, `File/` |
| Process | `release.yml` | A release pipeline that waits at every gate until the visitor signs | `Process/` |
| Projects | `debugger` | Our work, drawn in characters. Pick a part and step into the layers behind it | `Projects/` |
| Team | `AUTHORS` | Who writes, who checks, who approves, the way Git signs a change | `Team/`, `Portrait/` |
| Backup | `backup.bin` | One of us is away, and the other two and the documents have it all: the arithmetic that lets a server lose a disk, really calculated | `Backup/` |
| Quality | `tests/` | Tests of this page that the visitor starts, in their own browser. One fails, on purpose | `Quality/` |
| Ways to start | `start.sh` | New, repair or upkeep: steps, a decision, a loop | `Options/` |
| Handover | `OWNER` | One command changes the owner of everything | `Handover/` |
| Questions | `issues/` | Answered questions are closed issues. The next one is the visitor's | `Questions/` |
| Contact | `brief.md` | The visitor's answers write the first document | `Contact/` |
| Footer | `CHANGELOG.md` | What changed on this page, and what is hidden in it | `Footer/` |

Around them: a status bar at the bottom of every screen (`Bar/`), line numbers on large screens (`Gutter/`), and the
menu, which is a small terminal (`Terminal/`). The tab in the corner of a section opens the code it is made of (`Source/`).

### Hidden files
There are ten. The list, the hints and the explanations are in `src/components/Eggs/eggs.js`; the end of the page
shows which ones a visitor has found. Nothing is stored, so a reload starts from zero. `Eggs/` is loaded after the
page and lives in a React root of its own, so it can never slow down or break the page.

<details>
<summary>Where they are (spoilers)</summary>

| File | How to find it |
| --- | --- |
| `.semicolon` | "1 warning" in the status bar, or the end of the program in the hero: it is a Greek question mark |
| `.moth` | Sits above the heading of a random section. Fails one of our tests until it is caught |
| `.sudo` | Terminal: `sudo make me a website` |
| `.vim` | Terminal: `vim`, then find the way out (`:q!`) |
| `.teapot` | Terminal: `make coffee` |
| `.qrcode` | The code on the ID card of Velantra Smart ID can be scanned. Terminal: `hello world` |
| `.backup` | Terminal: `rm -rf /` |
| `.konami` | ↑ ↑ ↓ ↓ ← → ← → B A, or `debug` in the terminal |
| `.breakpoint` | Click a line number and scroll past it, or `break` in the terminal |
| `.console` | Developer tools: `delta()` |

A new one needs an entry in `eggs.js` and a call of `find('its-id')` where it is found.
</details>

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in /dist (pre-rendered HTML, see below)
npm run preview  # preview the production build
npm run lint     # ESLint (also runs in CI)
npm test         # opens the built site in Chrome and checks it (also runs in CI, see "Tests")
npm run test:browsers  # the same in Firefox and in the engine of Safari
```

## Editing content
All text, links, team details and projects are in **`src/data/content.js`**, the twelve sample documents next to it in
**`src/data/documents.js`**. Navaneeth's intro is still a stand-in: replace it with one they've written.

- **Promises:** everything marked `PROMISE` is something the three of us do on every project. Only keep what is true.
- **The samples are true as well.** They describe this page: when it changes, change them too, and add a line to
  `history` in `documents.js`.
- **What belongs together:** the build stops, and says why, if the page would promise twelve documents and show
  eleven, name a layer that doesn't exist, and so on (`checkContent` in `src/entry-server.jsx`).
- **Photos:** team photos and portraits are explained below.
- **Links:** replace the `'#'` values. Real URLs automatically open in a new tab; links left as `'#'` or `''`
  (team socials, a project's `link` / `code`) are not shown.
- **Page title, description and link previews:** in `index.html`.

## Look
Colours and the shared classes `.wrap`, `.section`, `.title`, `.lead`, `.btn` and `.link` are in `src/index.css`.

- A section says which ground it lies on in `content.js` (white, desk, mark or ink). Its colours follow by
  themselves: use `var(--praveen)`, `var(--soft)`, `var(--line)` and `var(--ground)`, not fixed ones.
- Heights are multiples of `--row`, one line of text.
- One yellow button per screen, `.btn--plain` or `.link` for everything else.
- `<Panel>` is a frame with its name in the top line, `<File>` a file open in an editor, `<Choice>` one of several.

### Typeface
JetBrains Mono, under the SIL Open Font License (`src/fonts/OFL.txt`). `src/fonts/jetbrains-mono.woff2` holds only the
characters the site needs: Latin letters, arrows, and the lines and blocks text-mode drawings are made of. **A
character that isn't in it shows up in another font and breaks the columns.** (₹ is the one exception: the typeface
doesn't have it, and it only appears in the budget choices.) To add one, make the file again from the original
(`JetBrainsMono[wght].ttf` in the Google Fonts repository), for example with the npm package `subset-font`:

```js
subsetFont(ttf, characters, {
  targetFormat: 'woff2',
  noLayoutClosure: true,
  variationAxes: { wght: { min: 400, max: 800, default: 500 } },
});
```

The portraits use IBM Plex Mono.

## Screen sizes
The site fits everything from a folded phone (280 px wide) to an ultrawide monitor. When you add something:

- **Text and spacing** are in `rem`, not `px`, so the page also grows with the visitor's own text size. From
  2200 px wide the whole layout scales up (`src/index.css`).
- **`@variant short { … }`** is for phones held sideways.
- **`@variant hover { … }`** is for hover effects. It leaves out touch screens, where they would stick after a tap.
  `@variant aimed { … }` is the same plus keyboard focus.
- **Notches and home bars:** colours run on underneath them, content doesn't. `--gutter`, `--notch` and `--home-bar`
  already include them, so use those for anything at the edge of the screen. `--bar` is what the status bar takes
  from the bottom.
- **Paper and high contrast** have their own styles: `src/print.css`, and `forced-colors` in `src/index.css`.
- **Without JavaScript** everything that opens with a click is open: `@media (scripting: none)`.

## Tests
`npm test` builds the site and opens it in the Chrome on your computer. The tests are in `tests/site.spec.js`. R1 to R6
are the requirements list visitors can read on the page (document 03):

- **R1** fits fourteen screen sizes, with no text off the screen, no scrolling sideways and no errors
- **R2** can be read without JavaScript
- **R3** works with the keyboard alone
- **R4** passes an accessibility check (axe)
- **R5** asks nothing of other companies' servers and stores nothing
- **R6** turns the visitor's answers into a finished brief

Plus the triangle's record, the portraits, the sections that work something out, and all ten hidden files. Screens
under 1000 px wide are tested as touch screens, and scrollbars are visible, as on most computers.

A pull request is tested before it is merged and the site again before it goes online (`.github/workflows/`). Close
`npm run preview` first: Vite allows only one preview at a time.

`npm run test:browsers` runs the same tests in Firefox and in WebKit, the engine inside Safari. The first run
downloads both (they take about 550 MB on the disk). It takes much longer than in Chrome, so run it before a bigger
change goes online. On a computer with 8 GB of memory, add `-- --workers=1`.

## Team portraits
The team section shows portraits made of characters. They start as all 0s, reveal top-to-bottom when scrolled into
view, and the characters move away from the cursor. The art is generated with Python and Pillow:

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

## Contact, project brief and WhatsApp
- The email address and WhatsApp number are `site.email` and `site.whatsapp` in `src/data/content.js`.
- The form writes the client's answers into a WhatsApp message or an email, which they send from their own app, or
  prints them as a PDF. The site itself sends and stores nothing, so there is no form service to set up. The wording
  is in `src/utils/enquiry.js`; the budget and timing choices are `briefOptions` in `content.js`.

## Icons and preview image
The logo is drawn in `public/favicon.svg`, and again in `src/components/Logo/Logo.jsx`. `node scripts/images.mjs` makes
the other sizes and the link-preview image `public/og-image.png` from it, from the triangle and from the headline.

## Deploying (GitHub Pages)
The site is published to **https://deltaforce-portfolio.github.io/Deltaforce3ree/** by
`.github/workflows/deploy.yml`, which builds and tests the site on every push to `main` and then uploads `dist/`.
If a test fails, nothing is published and the old version stays online.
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
- What few people open is only loaded when they do: the commands of the terminal, the code window, the hidden files.
- `404.html` is generated at the same time from `src/components/NotFound/NotFound.jsx`, and so is `sitemap.xml`.
- If one section breaks in somebody's browser, only that section disappears (`ErrorBoundary.jsx`, used in `App.jsx`).
- Fonts are self-hosted (`src/fonts.css`) and preloaded; the portrait canvases only draw near the viewport.
- To check the score: `npm run build && npm run preview`, open the site in Chrome or Edge, then
  DevTools → Lighthouse → Analyze page load (try both Mobile and Desktop).

## Structure
```
src/
  data/content.js          ← all editable content
  data/documents.js        ← the twelve documents, and what changed on this page
  data/memberArt.json      ← the team portraits (generated)
  index.css                ← global: colours, base styles, shared classes
  fonts.css                ← self-hosted fonts
  print.css                ← what the page and the brief look like on paper
  hooks/useTriangle.js     ← the triangle and the record of its changes
  utils/bus.js             ← short messages between parts that don't know each other
  utils/motion.js          ← animation helper that respects "reduce motion"
  utils/enquiry.js         ← wording of the WhatsApp and email messages
  utils/links.js           ← placeholder-link check, new-tab attributes
  components/
    Process/
      Process.jsx          ← markup + behaviour
      Process.css          ← styles for this component only
      signature.js         ← the logic behind a drawing sits next to it
    ...                    ← every component follows the same pattern
tests/site.spec.js         ← the checks behind `npm test`
```

### Component CSS
Each component imports its own stylesheet (`import './Bar.css'`). Component CSS files start with
`@reference "../../index.css";` so they can use Tailwind's `@apply` with the project's colours and fonts,
and wrap their rules in `@layer components` so one-off utility classes in the JSX can still override them.
Keep `import './index.css'` first in `main.jsx` — it defines the layer order the component styles rely on.
