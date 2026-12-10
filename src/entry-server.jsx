// Build-time entry: renders the page to static HTML (see scripts/prerender.mjs).
// Visitors get real content in the first response; React then hydrates it in the browser.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
