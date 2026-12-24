import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
// Global styles first: they define the cascade-layer order that component CSS relies on.
import './index.css';
import './fonts.css';
import './print.css';
import App from './App.jsx';

document.documentElement.dataset.js = ''; // for styles that wait for something to happen

const container = document.getElementById('root');
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Production HTML is pre-rendered (scripts/prerender.mjs), so attach to it; in dev, render fresh.
if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);

// The hidden files come last and in a root of their own: whatever happens in there, the page stays whole
const whenIdle = window.requestIdleCallback ?? ((run) => setTimeout(run, 1000));
whenIdle(async () => {
  const { default: Eggs } = await import('./components/Eggs/Eggs.jsx');
  createRoot(document.body.appendChild(document.createElement('div'))).render(<Eggs />);
});
