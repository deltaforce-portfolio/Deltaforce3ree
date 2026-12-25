import { useSyncExternalStore } from 'react';
import { useStyle } from '../style.js';

/** The browser's own measurement of this visit, known a moment after the page has been read */
const subscribe = (listener) => {
  window.addEventListener('load', listener);
  return () => window.removeEventListener('load', listener);
};
const ready = () => performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd ?? 0;

export default function Stopwatch() {
  const { words } = useStyle();
  const time = useSyncExternalStore(subscribe, ready, () => 0);
  return time > 0 && <p>{words.footnote((time / 1000).toFixed(2))}</p>;
}
