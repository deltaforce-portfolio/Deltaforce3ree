/*
 * The parts of each product you can pick, drawn with characters. Most drawings are written here the way they look
 * on the page. The rest are lines that grow with the room they have.
 */

/** Lines of characters. Without enough room for all of it, it shows as many whole pieces as fit. */
const Picture = ({ piece = 1, gap = 0, className = '', children }) => (
  <span className={`front__picture ${className}`} style={{ '--piece': `${piece}ch`, '--gap': `${gap}ch` }}>
    {children.slice(1, -1)}
  </span>
);

/** One sign, as often as it fits into its share of the line. Without a share it takes the rest. */
const Fill = ({ sign, share }) => (
  <span className="front__fill" style={share && { '--share': share }}>
    {sign.repeat(80)}
  </span>
);

const Line = ({ children }) => <span className="front__line">{children}</span>;

const Send = () => (
  <span className="front__send">
    <span>→</span>
  </span>
);

// ── PrepKind ────────────────────────────────────────────────

const VOICE = `
      ▄   █               █ ▄             ▄
  ▄   █ ▄ █ █         █ ▄ █ █   █       ▄ █
▄ █ █ █ █ █ █ █ ▄   █ █ █ █ █ █ █ ▄   ▄ █ █
█ █ █ █ █ █ █ █ █ █ █ █ █ █ █ █ █ █ █ █ █ █
▀ █ █ █ █ █ █ █ ▀   █ █ █ █ █ █ █ ▀   ▀ █ █
  ▀   █ ▀ █ █         █ ▀ █ █   █       ▀ █
      ▀   █               █ ▀             ▀
`;

const RATINGS = [0.84, 0.5, 0.7, 0.6];

const PLANS = `
        ┌───┐
    ┌───┤[x]│
┌───┤[x]│[x]│
│[x]│[x]│[x]│
└───┴───┴───┘
`;

// ── Velantra Smart ID ───────────────────────────────────────

const HOLDER = `
 ▄██▄  ───────
 ▀██▀  ────
▄████▄ ──────
██████ ─────
`;

// Point a phone at it
const CODE = `
█▀▀▀▀▀█ ▄▄ ▀▄ █▀▀▀▀▀█
█ ███ █ ▄█▄██ █ ███ █
█ ▀▀▀ █ ▀█ ▀▄ █ ▀▀▀ █
▀▀▀▀▀▀▀ █▄▀▄█ ▀▀▀▀▀▀▀
▄▀▄███▀▄▀▀  ███▄▀█▄█
▄ █▄▀▄▀▀ ▄ █▄ ▀▀▄▄
▀▀ ▀▀▀▀▀█▀▀ █▀▀▄▀█▀▀▀
█▀▀▀▀▀█ ▄▀█  █▀ ▄▀███
█ ███ █ █▀▄█▄ ▀ ▄ █▀▀
█ ▀▀▀ █ ▄█▄  ▄█▄  ▄█▀
▀▀▀▀▀▀▀  ▀ ▀       ▀
`;

const MONTH = `
     ● ● ● · ·
 ● ● ● ● ● · ·
 ● ● ◇ ● ● · ·
 ● ● ● ● ● · ·
 ● ● ● · · · ·
`;

const CAME_AND_LEFT = `
 →  ──:──
 ←  ──:──
`;

const SUN = `
  \\    │    /
    ▄█████▄
─── ███████ ───
    ▀█████▀
  /    │    \\
~~~~~~~~~~~~~~~
 ~~~~~~~~~~~~~
`;

const DAYS_OFF = `
 · · ■ ■ ■ · ·
`;

const RECEIPT = `
 ──────── ───
 ─────    ───
 ───────  ───
 ════════════
          ───
`;

/** The bar at the bottom of the app: where you are is lit. */
const Tabs = ({ at }) => (
  <span className="front__tabs front__tall">
    {['■', '●', '◆', '▲'].map((sign, index) => (
      <span key={sign} data-here={index === at || undefined}>
        {sign}
      </span>
    ))}
  </span>
);

// ── Zephr ───────────────────────────────────────────────────

const MEALS = [
  { sign: '▓', share: 0.22 },
  { sign: '▒', share: 0.36 },
  { sign: '░', share: 0.26 },
];

const SPENT = `
            ██
   ▄▄       ██       ▄▄
   ██    ▄▄ ██       ██       ██
▄▄ ██    ██ ██ ▄▄    ██ ▄▄    ██
██ ██ ▄▄ ██ ██ ██ ▄▄ ██ ██ ▄▄ ██ ▄▄
██ ██ ██ ██ ██ ██ ██ ██ ██ ██ ██ ██
───────────────────────────────────
`;

const PILLS = `
[x] (███░░░)    [x] (███░░░)

[x] (███░░░)    [ ] (███░░░)

[ ] (███░░░)    [ ] (███░░░)
`;

const NOTE = `
───────
────
──────
─────
`;

const LOCK = `
   ▄█████▄
  ██     ██
  ██     ██
▄▄██▄▄▄▄▄██▄▄
█████   █████
██████ ██████
▀▀▀▀▀▀▀▀▀▀▀▀▀
`;

const LOCKED = `
x#9%k@2
7&q*w!0
%1$f^8@
p+3=x?6
`;

// ── Stock data pipeline ─────────────────────────────────────
// Four pieces, 18 characters wide, that join into one pipe. The line along the top comes from the start and wakes
// sender and receiver together.

const START = `
    ┌─────────────
    │
    │
    │
    │
   ██▄▄
   ██████▄▄
   ██████████▄▄
   ██████████▀▀
   ██████▀▀
   ██▀▀

`;

const SENDER = `
───────┬──────────
       │
       │
       │
       ▼
       │     │
 │     █  │  █
 █  │  █  ░  █━━━━
 █  ░  █  ░  │  ■
 │  ░  █  │   ━━━━
    │  │

`;

// The fifth message waits outside until the others move on
const STREAM = `
──────────────────






━━━━━━━━━━━━━━━━━━
  ■   ■   ■   ■   ■
━━━━━━━━━━━━━━━━━━


`;
const MESSAGES = 8; // the row they are in

const RECEIVER = `
─────────┐
         │
         │
         │
         ▼
   ┌───┬───┬───┐
   │ ■ │ ■ │ ■ │
━━━├───┼───┼───┤
■  │ ■ │ ■ │   │
━━━├───┼───┼───┤
   │   │   │   │
   └───┴───┴───┘
`;

/** A piece of the pipe, row by row. Small screens leave out the second to the fourth. */
const Station = ({ moving, children }) =>
  children
    .slice(1, -1)
    .split('\n')
    .map((row, index) => (
      <span
        key={index}
        className={index > 0 && index < 4 ? 'front__row front__tall' : 'front__row'}
        data-moving={index === moving || undefined}
      >
        {row}
      </span>
    ));

/** One for every place in systems.js */
export const drawings = {
  'Sign in': (
    <>
      <span className="front__field">you@example.com</span>
      <span className="front__field">••••••••</span>
      <Send />
    </>
  ),
  Interview: (
    <Picture piece={2} gap={1}>
      {VOICE}
    </Picture>
  ),
  Feedback: RATINGS.map((share) => (
    <Line key={share}>
      <Fill sign="█" share={share} />
      <Fill sign="░" />
    </Line>
  )),
  Plans: <Picture className="front__picture--large">{PLANS}</Picture>,

  'ID card': (
    <>
      <span className="front__paper">
        <Picture className="front__tall">{HOLDER}</Picture>
        <Picture className="front__picture--code">{CODE}</Picture>
      </span>
      <Tabs at={0} />
    </>
  ),
  Attendance: (
    <>
      <Picture className="front__picture--month">{MONTH}</Picture>
      <Picture className="front__tall">{CAME_AND_LEFT}</Picture>
      <Tabs at={1} />
    </>
  ),
  Leave: (
    <>
      <Picture>{SUN}</Picture>
      <Picture className="front__tall">{DAYS_OFF}</Picture>
      <Tabs at={2} />
    </>
  ),
  Expenses: (
    <>
      <span className="front__paper front__paper--torn">
        <Picture>{RECEIPT}</Picture>
      </span>
      <Tabs at={3} />
    </>
  ),

  Calories: (
    <>
      {MEALS.map((meal, index) => (
        <Line key={meal.sign}>
          <span>{index ? '+ ' : '  '}</span>
          <Fill {...meal} />
        </Line>
      ))}
      <Line>
        <Fill sign="─" />
      </Line>
      <Line>
        <span>= </span>
        {MEALS.map((meal) => (
          <Fill key={meal.sign} {...meal} />
        ))}
      </Line>
    </>
  ),
  Money: (
    <Picture piece={3} gap={1}>
      {SPENT}
    </Picture>
  ),
  Medicine: (
    <Picture piece={16} gap={4}>
      {PILLS}
    </Picture>
  ),
  Vault: (
    <span className="front__vault">
      <Picture>{NOTE}</Picture>
      <Picture>{LOCK}</Picture>
      <Picture>{LOCKED}</Picture>
    </span>
  ),

  Start: <Station>{START}</Station>,
  Sender: <Station>{SENDER}</Station>,
  Stream: <Station moving={MESSAGES}>{STREAM}</Station>,
  Receiver: <Station>{RECEIVER}</Station>,
};
