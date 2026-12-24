import { useSyncExternalStore } from 'react';
import { sections } from '../../data/content.js';
import { tell } from '../../utils/bus.js';

/*
 * The hidden files. `hint` leads to one, `note` explains it once it is found. Whatever needs a keyboard or a mouse
 * also works as a command in the terminal (Terminal/commands.js), so phones can find all of them.
 * What was found is forgotten when the page closes: the site keeps nothing on the visitor's device.
 */
export const eggs = [
  {
    id: 'semicolon',
    hint: 'The bar at the bottom of the screen shows a warning. Look into it.',
    note: 'A Greek question mark. It looks like a semicolon, and no program will run with it.',
  },
  {
    id: 'moth',
    hint: 'One of our tests fails, on purpose. The reason has wings and is somewhere on this page.',
    note: 'The most famous bug in computing was a moth as well. It was taped into a logbook in 1947.',
  },
  {
    id: 'sudo',
    hint: 'Open the terminal and tell it: make me a website. If it refuses, ask with more authority.',
    note: 'The magic word. Every programmer knows the cartoon it comes from: xkcd, number 149.',
  },
  {
    id: 'vim',
    hint: 'Open vim in the terminal. Getting in is the easy part.',
    note: 'You got out of Vim. Many have asked the internet how.',
  },
  {
    id: 'teapot',
    hint: 'Three hard-working developers. Ask the terminal to make coffee.',
    note: 'Error 418 is real. It was written down on 1 April 1998, in RFC 2324.',
  },
  {
    id: 'qrcode',
    hint: 'One of our projects draws an ID card with a code on it. Scan it with a phone and tell the terminal what it says.',
    note: 'Hello World is the first program everybody writes. The code on the ID card really says it.',
  },
  {
    id: 'backup',
    hint: 'Delete everything: rm -rf / in the terminal. We mean it.',
    note: 'All of it gone, and all of it back. That is what backups are for.',
  },
  {
    id: 'konami',
    hint: 'Up, up, down, down. You know the rest.',
    note: 'Every box on the page, drawn. That is how a page looks to us.',
  },
  {
    id: 'breakpoint',
    hint: 'On a large screen, click a line number at the left edge and scroll past it. Elsewhere, tell the terminal: break',
    note: 'A breakpoint. The program stops there, so you can look around in it.',
  },
  {
    id: 'console',
    hint: 'Open the developer tools of your browser. Somebody left a message in the console.',
    note: 'You read the console. So do we, all day.',
  },
];

const NONE = [];
let found = NONE;
const watchers = new Set();
const watch = (watcher) => {
  watchers.add(watcher);
  return () => watchers.delete(watcher);
};

/** Puts a hidden file on the list, once. */
export function find(id) {
  if (found.includes(id)) return;
  found = [...found, id];
  watchers.forEach((watcher) => watcher());
  tell('found', id);
}
export const isFound = (id) => found.includes(id);
export const countFound = () => found.length;

/** The section the moth sits in, chosen anew on every visit. Not the first ones: it should take some looking. */
let home;
export function mothFile() {
  const homes = sections.slice(2, -1);
  home ??= homes[Math.floor(Math.random() * homes.length)];
  return home;
}

/** The ids of everything found so far. */
export const useFound = () =>
  useSyncExternalStore(
    watch,
    () => found,
    () => NONE,
  );
