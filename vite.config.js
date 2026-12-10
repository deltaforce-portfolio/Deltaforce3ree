import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages serves this repo at https://deltaforce-portfolio.github.io/Deltaforce3ree/,
// so every asset URL needs that prefix. For a host that serves from the domain root
// (Vercel, Netlify, a custom domain), build with BASE_PATH=/ instead.
const base = process.env.BASE_PATH || '/Deltaforce3ree/';

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
});
