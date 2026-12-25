import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { styles } from '../data/content.js';
import { prefersReducedMotion } from '../utils/motion.js';

/*
 * The site has four styles, one for each of us and a common one. <html data-style="…"> says which one is on, and
 * the stylesheets in this folder listen to it. It is missing until the visitor has picked one; until then, and
 * without JavaScript, the site is in the common style.
 */
const KEY = 'deltaforce3ree-style'; // also in public/style.js, which puts it back on the next visit
const page = () => document.documentElement;
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** What the visitor picked, or null. */
export const pickedStyle = () => (Object.hasOwn(styles, page().dataset.style ?? '') ? page().dataset.style : null);
export const usePickedStyle = () => useSyncExternalStore(subscribe, pickedStyle, () => null);

/** The style that is on, and the words that go with it. */
export function useStyle() {
  const style = usePickedStyle() ?? 'common';
  return { style, words: styles[style] };
}

/** Sections are not equally tall in every style. Returns a function that brings back what is on the screen now. */
function holdPlace() {
  const middle = window.innerHeight / 2;
  const section = [...document.querySelectorAll('main > *, footer')].find(
    (el) => el.getBoundingClientRect().bottom > middle,
  );
  if (!section || window.scrollY === 0) return () => {};
  if (window.scrollY + window.innerHeight >= page().scrollHeight - 2) {
    return () => window.scrollTo({ top: page().scrollHeight, behavior: 'instant' }); // still at the very end
  }
  const before = section.getBoundingClientRect();
  const share = (middle - before.top) / before.height;
  return () => {
    const { top, height } = section.getBoundingClientRect();
    window.scrollBy({ top: top + height * share - middle, behavior: 'instant' });
  };
}

let changing = false;

/** Turns the whole site into another style. `also` runs at the same moment, behind the style's own transition. */
export function pickStyle(style, also) {
  if (changing) return; // the first of two quick picks counts
  try {
    localStorage.setItem(KEY, style);
  } catch {
    // Storage is switched off: the opening screen will ask again next time
  }
  if (style === pickedStyle()) {
    also();
    return;
  }
  const change = () => {
    const comeBack = holdPlace();
    flushSync(() => {
      page().dataset.style = style;
      listeners.forEach((listener) => listener());
    });
    also();
    comeBack();
  };
  if (!document.startViewTransition || prefersReducedMotion()) {
    change();
    return;
  }
  changing = true;
  const { ready, updateCallbackDone } = document.startViewTransition(change);
  updateCallbackDone.finally(() => {
    changing = false;
  });
  ready.catch(() => {}); // no animation, because the phone was just turned, for example. The style has changed all the same
}
