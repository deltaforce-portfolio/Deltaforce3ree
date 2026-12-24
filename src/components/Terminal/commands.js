import { countFound, eggs, find, isFound } from '../Eggs/eggs.js';
import { sections, site, team } from '../../data/content.js';
import { history } from '../../data/documents.js';
import { tell } from '../../utils/bus.js';
import { prefersReducedMotion } from '../../utils/motion.js';

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/* A command answers with a text, or with { table, text }: pairs that stay in two columns on every screen */
const HELP = {
  table: [
    ['ls', 'the files of this page'],
    ['cat docs', 'go and read one of them'],
    ['git log', 'what has changed on this page'],
    ['npm test', 'run our tests, here and now'],
    ['pull', 'move a corner of the triangle, like this: pull hemanth 0.5 0.5'],
    ['whoami', 'who we think you are'],
    ['hire', 'start a project'],
    ['exit', 'close this'],
  ],
  text: "There are more. We didn't write them down, which is unlike us.",
};

const TEAPOT = `        _
     __(_)__
 __ /       \\  __
 \\ \\         \\/ /
  \\ \\           |
   \\_\\         /
      \\_______/

418 I'm a teapot.
No coffee from here. We do make websites.`;

const CAT = ` /\\_/\\
( o.o )
 > ^ <

Meow. To read a file, say which one: cat docs`;

const LINT = `main.js, line 10: this is not a semicolon.
It is a Greek question mark, U+037E. The two look exactly the same,
and nobody would ever swap them on purpose.

Found by reading every character. We are like that.`;

/** A section by its file name, its label or its id: "docs/", "Documents", "brief". */
function locate(name = '') {
  const clean = name.toLowerCase().replace(/^\.?\//, '');
  if (!clean) return undefined;
  return (
    sections.find(({ id, file, label }) => [id, file.toLowerCase(), file.toLowerCase().replace(/\/$/, ''), label.toLowerCase()].includes(clean)) ??
    sections.find(({ file, label }) => `${file} ${label}`.toLowerCase().includes(clean))
  );
}

function list(all) {
  const files = sections.map(({ file, label }) => [file, label]);
  if (!all) return { table: files };
  const hidden = eggs.map(({ id }) => (isFound(id) ? [`.${id}`, 'found'] : ['.????????', '']));
  return {
    table: [...hidden, ...files],
    text: `${countFound()} of ${eggs.length} hidden files found. That is ten, not two. The hints are at the end of the page: cat changelog`,
  };
}

/** rm -rf /. One section after the other goes, and then all of them come back. */
async function removeEverything({ print }) {
  const files = sections.map(({ id }) => document.getElementById(id)).filter(Boolean).reverse();
  const names = [];
  const pause = prefersReducedMotion() ? 20 : 110;
  try {
    for (const file of files) {
      file.style.visibility = 'hidden';
      names.push(`removed ${sections.find(({ id }) => id === file.id).file}`);
      print(names.slice(-10).join('\n'));
      await wait(pause);
    }
    print('Nothing left. Quiet, isn’t it?');
    await wait(1700);
  } finally {
    files.forEach((file) => file.style.removeProperty('visibility'));
  }
  find('backup');
  return `Restored from backup: ${sections.length} files, none missing.

We keep one of every project, and we try it out before we need it.`;
}

const commands = {
  help: () => HELP,
  ls: ({ args }) => list(args.some((arg) => /^-\w*a/.test(arg))),
  dir: () => ({ ...list(false), text: "This isn't Windows, but fine." }),
  pwd: () => '/home/you/looking-for-developers',
  whoami: () => 'Somebody who types commands into a website. We would get along.',
  date: () => new Date().toString(),
  echo: ({ rest }) => rest || ' ',
  history: ({ past }) => past.map((line, i) => `${String(i + 1).padStart(3)}  ${line}`).join('\n'),
  uname: () => `${site.shortName}, version ${history.at(-1).rev}, built ${site.issued}${site.revision && ` from ${site.revision}`}`,
  ping: () => 'pong',
  42: () => 'Yes. But what was the question? You can write it down in brief.md.',
  man: () => 'Which manual? We write twelve of them for every project: cat docs',
  nano: () => 'A sensible choice. Nobody has ever got lost in nano.',
  emacs: () => 'A fine operating system. The editor is a matter of taste.',
  tabs: () => 'Two spaces. It is settled, see the design document.',
  matrix: () => 'There is no spoon. There is documentation, though.',
  curl: () => 'HTTP/1.1 200 OK',
  clear: ({ print }) => print(null),

  cd({ args, go }) {
    if (/^\.\.\/?$/.test(args[0])) return 'This is the top. From here you can only scroll down.';
    const section = locate(args[0]);
    return section ? go(section.id) : `cd: ${args[0] ?? 'where to'}? Try ls.`;
  },
  cat({ args, go, brief }) {
    if (!args.length) return CAT;
    const section = locate(args[0]);
    if (!section) return `cat: ${args[0]}: no such file. Try ls.`;
    if (section.id !== 'contact') return go(section.id);
    const lines = Object.entries(brief).filter(([, value]) => value?.trim());
    if (!lines.length) return 'brief.md is empty. It is waiting for your idea: hire';
    return lines.map(([key, value]) => `${key}: ${value}`).join('\n');
  },
  git({ args, changes }) {
    if (args[0] === 'log') return { table: history.toReversed().map(({ rev, date, what }) => [`Δ${rev}`, `${what}, ${date}`]) };
    if (args[0] === 'diff') return { table: changes.map(({ text, by, when }, n) => [`Δ${n}`, `${text} (${by}, ${when})`]) };
    if (args[0] === 'blame') return `${team.map(({ name }) => name).join(', ')}. All three of us, for all of it.`;
    if (args[0] === 'push') return args.includes('--force') ? 'No. Not to main, not on our watch.' : 'Everything is up to date.';
    return 'On branch main\nUntracked files:\n  your-idea\n\nUse "hire" to add it.';
  },
  npm({ args, go }) {
    if (/^t/.test(args[0])) {
      go('quality');
      tell('test');
      return undefined;
    }
    if (/^i/.test(args[0])) return 'added 3 developers and 12 documents\nfound 0 excuses';
    return 'Try npm test. It really runs them.';
  },
  hire: ({ go }) => go('contact'),
  exit: ({ close }) => close(),

  hello({ rest }) {
    if (!rest.startsWith('world')) return 'Hello to you, too. Programmers usually greet the whole world.';
    find('qrcode');
    return 'Hello, World.\n\nThe first program everybody writes, and the code on the ID card of Velantra Smart ID.';
  },
  lint() {
    find('semicolon');
    return LINT;
  },
  async sudo({ rest, print, go }) {
    if (!/make me an? \w+/.test(rest)) return 'You are the client. You have the last word here anyway.';
    find('sudo');
    print('Okay.');
    await wait(1100);
    go('contact');
    return undefined;
  },
  make({ rest }) {
    if (/coffee|tea/.test(rest)) {
      find('teapot');
      return TEAPOT;
    }
    if (/^me /.test(rest)) return 'What? Make it yourself.';
    return `make: *** No rule to make "${rest || 'nothing'}". Stop.`;
  },
  rm(context) {
    if (!/-\w*r/.test(context.rest)) return 'rm: we would rather not. Try it with -rf / if you dare.';
    return removeEverything(context);
  },
  vim({ openVim }) {
    openVim();
  },
  konami: () => tell('debug'),
  break: ({ close }) => {
    close();
    tell('pause');
  },
  console() {
    find('console');
    return 'It says: "You read the console. So do we."\n\nOn a computer you can also open it with F12.';
  },
  moth: () => (isFound('moth') ? 'Already taped into the logbook. See tests/.' : 'It is on this page, somewhere. We can hear it.'),
  pull({ args }) {
    const corner = team.findIndex(({ id }) => id === args[0]);
    const to = args.slice(1, 3).map(Number);
    if (corner < 0 || to.length < 2 || to.some((n) => !Number.isFinite(n))) return 'Like this: pull hemanth 0.5 0.5\nThe numbers go from -1 to 1.';
    tell('pull', { corner, to });
    return `${team[corner].name} is on the way to ${to.join(', ')}.`;
  },
};
Object.assign(commands, {
  '?': commands.help,
  hi: commands.hello,
  open: commands.cat,
  less: commands.cat,
  goto: commands.cd,
  vi: commands.vim,
  nvim: commands.vim,
  brew: commands.make,
  coffee: () => commands.make({ rest: 'coffee' }),
  spaces: commands.tabs,
  quit: commands.exit,
  ':q': commands.exit,
  debug: commands.konami,
  start: commands.hire,
});

/** Runs one line. Returns what it answers, or nothing if it did something else instead. */
export function execute(line, context) {
  const [name, ...args] = line.trim().split(/\s+/);
  const key = name.toLowerCase().replace(/(?<=\w)[,.!]+$/, ''); // "Hello, world!"
  const command = Object.hasOwn(commands, key) && commands[key];
  if (command) return command({ ...context, args, rest: args.join(' ').toLowerCase() });
  const section = locate(line.trim());
  if (section) return context.go(section.id);
  return `${name}: command not found. Try help.`;
}
