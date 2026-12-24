/*
 * What is behind the screen of each project, place by place: `see` is the part of the screen, `layers` is what the
 * program goes through there, from the screen down. Only what the projects' own pages and code show.
 */
const APP = { kind: 'link', name: 'REST API', does: 'carries the request to the company' };
const FRAPPE = { kind: 'data', name: 'Frappe', does: 'the company system that keeps the records' };
const OWN_ROWS = { kind: 'guard', name: 'Row-level security', does: 'everybody reaches only their own entries' };

export const systems = {
  prepkind: {
    view: 'browser',
    cuts: [
      {
        see: 'Sign in',
        layers: [
          { kind: 'screen', name: 'React page', does: 'asks who you are' },
          { kind: 'service', name: 'Firebase Authentication', does: 'checks it' },
        ],
      },
      {
        see: 'Interview',
        layers: [
          { kind: 'screen', name: 'React page', does: 'records your voice' },
          { kind: 'link', name: 'REST API', does: 'carries question and answer' },
          { kind: 'service', name: 'AI interviewer', does: 'listens and asks the next question' },
        ],
      },
      {
        see: 'Feedback',
        layers: [
          { kind: 'screen', name: 'React page', does: 'shows ratings and better answers' },
          { kind: 'data', name: 'Firestore', does: 'keeps them' },
        ],
      },
      {
        see: 'Plans',
        layers: [
          { kind: 'screen', name: 'React page', does: 'lists the plans' },
          { kind: 'service', name: 'Payment service', does: 'takes the payment' },
        ],
      },
    ],
  },
  'smart-id': {
    view: 'phones',
    cuts: [
      {
        see: 'ID card',
        layers: [
          { kind: 'screen', name: 'Flutter app', does: 'shows your card with a QR code' },
          { kind: 'service', name: 'Velantra SmartGate', does: 'reads the code at the gate' },
        ],
      },
      {
        see: 'Attendance',
        layers: [{ kind: 'screen', name: 'Flutter app', does: 'shows when you came and left' }, APP, FRAPPE],
      },
      {
        see: 'Leave',
        layers: [{ kind: 'screen', name: 'Flutter app', does: 'asks for days off' }, APP, FRAPPE],
      },
      {
        see: 'Expenses',
        layers: [{ kind: 'screen', name: 'Flutter app', does: 'sends in a claim' }, APP, FRAPPE],
      },
    ],
  },
  zephr: {
    view: 'browser',
    cuts: [
      {
        see: 'Calories',
        layers: [
          { kind: 'screen', name: 'React page', does: 'adds up the day' },
          OWN_ROWS,
          { kind: 'data', name: 'Postgres at Supabase', does: 'keeps the entries' },
        ],
      },
      {
        see: 'Money',
        layers: [
          { kind: 'screen', name: 'React page', does: 'shows where it went' },
          OWN_ROWS,
          { kind: 'data', name: 'Postgres at Supabase', does: 'keeps the entries' },
        ],
      },
      {
        see: 'Medicine',
        layers: [
          { kind: 'screen', name: 'React page', does: 'keeps track of what was taken' },
          OWN_ROWS,
          { kind: 'data', name: 'Postgres at Supabase', does: 'keeps the entries' },
        ],
      },
      {
        see: 'Vault',
        layers: [
          { kind: 'screen', name: 'React page', does: 'takes your secret notes' },
          { kind: 'guard', name: 'Encryption in the browser', does: 'locks them before they are sent' },
          { kind: 'data', name: 'Postgres at Supabase', does: 'only ever gets the locked version' },
        ],
      },
    ],
  },
  'stock-pipeline': {
    view: 'pipe',
    cuts: [
      {
        see: 'Start',
        layers: [
          { kind: 'service', name: 'Airflow', does: 'starts sender and receiver together' },
          { kind: 'service', name: 'Docker', does: 'the box it all runs in' },
        ],
      },
      {
        see: 'Sender',
        layers: [
          { kind: 'data', name: 'Recorded prices', does: 'a file with the history of the market' },
          { kind: 'service', name: 'Python', does: 'sends a price every two seconds' },
        ],
      },
      {
        see: 'Stream',
        layers: [{ kind: 'link', name: 'Apache Kafka', does: 'takes every message and passes it on' }],
      },
      {
        see: 'Receiver',
        layers: [
          { kind: 'service', name: 'Python', does: 'picks up the messages' },
          { kind: 'data', name: 'Amazon S3', does: 'files each one on its own' },
        ],
      },
    ],
  },
};
