import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Global styles first: they define the cascade-layer order that component CSS relies on.
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
