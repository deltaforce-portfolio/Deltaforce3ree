import { useSyncExternalStore } from 'react';

/* How much the comic has talked: Chatter.jsx says things, WordCount.jsx reads how many words that were. */
let count = 0;
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function say(text) {
  count += text.split(/\s+/).length;
  listeners.forEach((listener) => listener());
}

export const useWordsSaid = () => useSyncExternalStore(subscribe, () => count, () => 0);
