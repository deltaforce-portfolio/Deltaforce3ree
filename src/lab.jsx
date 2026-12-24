// TEMPORARY (deleted before the first commit): one section on its own. lab.html?only=Services
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './fonts.css';
import useTriangle from './hooks/useTriangle.js';

document.documentElement.dataset.js = '';
const only = new URLSearchParams(location.search).get('only');
const load = import.meta.glob('./components/*/*.jsx');
const { default: Part } = await load[`./components/${only}/${only}.jsx`]();

function Lab() {
  const triangle = useTriangle();
  const [brief, setBrief] = useState({});
  return (
    <main style={{ marginLeft: 'calc(-1 * var(--rail))' }}>
      <Part triangle={triangle} open="03" onOpen={(no) => console.log("onOpen", no)} brief={brief} onBrief={(more) => { console.log('onBrief', JSON.stringify(more)); setBrief((b) => ({ ...b, ...more })); }} />
    </main>
  );
}
createRoot(document.getElementById('root')).render(<StrictMode><Lab /></StrictMode>);
