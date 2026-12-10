# Deltaforce3ree — Team Portfolio

React + Vite + Tailwind CSS v4 + Lucide icons.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in /dist
npm run preview  # preview the production build
```

## Editing content
All text, links, team details, projects and skills live in **`src/data/content.js`**.
Everything there is placeholder content — replace it with your own.

- **Photos:** add images to `public/` (e.g. `public/team/praveen.webp`) and set `image: '/team/praveen.webp'`. Use WebP/AVIF, about 160×160 for portraits and 1280×800 for project shots.
- **Social links:** replace the `'#'` values. Real URLs automatically open in a new tab.
- **Contact form:** set `site.formEndpoint` to a form backend URL (e.g. Formspree). Until then, the form validates input and shows a confirmation, but **does not send anything**.

## Structure
```
src/
  data/content.js        ← all editable content
  hooks/useReveal.js     ← scroll-reveal (IntersectionObserver)
  components/            ← Navbar, Hero, About, Team, Projects, Skills, Contact, Footer + shared pieces
  index.css              ← theme tokens (colors, fonts, animations)
```
