/**
 * ──────────────────────────────────────────────────────────────
 *  THE TWELVE DOCUMENTS (section docs/)
 *  PROMISE: every new product comes with all of them.
 *
 *  `you`    what the client does with it. Exactly five say "Sign": one at the end of each stage (see `stages`
 *           in content.js).
 *  `what`   what the client gets out of it, in one sentence.
 *  `sample` the same document for THIS website. Everything in it is true: when the site changes, change it here
 *           too. The R numbers are the names of the tests in tests/site.spec.js.
 *           rows = [label, text], steps = a numbered list, tests = [number, text, how it is proved].
 * ──────────────────────────────────────────────────────────────
 */

export const edition = { version: '3', date: '24 Dec 2026' }; // of this website, and so of its documents

/** "03-requirements-list.md" */
export const fileOf = ({ no, name }) => `${no}-${name.toLowerCase().replaceAll(' ', '-')}.md`;

export const documents = [
  {
    no: '01',
    name: 'Project brief',
    stage: 'Discover',
    you: 'Check',
    what: 'Puts your idea, your customers and your goal on one page, so you can check that we understood you before work starts.',
    sample: {
      rows: [
        ['Goal', 'Business owners see how we work before they write to us.'],
        ['Who for', 'People who need a website, an app or a business system, and have been let down before.'],
        ['It worked if', 'They send us a project brief.'],
        ['In', 'One page, thirteen sections, every screen size.'],
        ['Not in', 'A blog, a shop, logins, tracking.'],
        ['Fixed', 'The three portraits stay the way they are.'],
      ],
    },
  },
  {
    no: '02',
    name: 'Statement of work',
    stage: 'Discover',
    you: 'Sign',
    what: 'Sets out what you get, the agreed dates, the price and how you can check the result, before any work starts.',
    sample: {
      rows: [
        ['You get', 'The page, its source code, its tests and these twelve documents.'],
        ['Not included', 'A domain name, photographs, advertising.'],
        ['Accepted when', 'Every line of the requirements list has passed its test.'],
        ['Changes', 'Only with a signed change request.'],
        ['Price', 'None, the page is our own. In yours, this line has a number and the payment dates.'],
      ],
    },
  },
  {
    no: '03',
    name: 'Requirements list',
    stage: 'Discover',
    you: 'Check',
    what: 'Numbers what the product must do, so each line can be checked and ticked off at the end.',
    sample: {
      intro: 'This page must:',
      tests: [
        ['R1', 'fit every screen from 280 to 3,440 pixels wide', '14 screen sizes'],
        ['R2', 'be readable without JavaScript', 'Test with scripts off'],
        ['R3', 'work with the keyboard alone', 'Keyboard test'],
        ['R4', 'pass an accessibility check, contrast included', 'axe, every section'],
        ['R5', 'ask nothing of other companies’ servers', 'Requests counted'],
        ['R6', 'turn the visitor’s answers into a finished brief', 'Form test'],
      ],
    },
  },
  {
    no: '04',
    name: 'Design document',
    stage: 'Design',
    you: 'Sign',
    what: 'Shows you the planned screens and explains in plain words how the product will be built, while it is still easy to change your mind.',
    sample: {
      rows: [
        ['Look', 'Everything is written, the pictures too. People who read code feel at home, and nobody else gets lost.'],
        ['Colours', 'Praveen red, Hemanth green, Navaneeth blue. Yellow is the cursor.'],
        ['Typeface', 'JetBrains Mono, made for reading code. Every character in it is equally wide.'],
        ['Decided', 'Two spaces, not tabs.'],
        ['Decided', 'Portraits drawn in characters. We tried cartoons. They looked odd.'],
        ['Decided', 'The text is in the page before any program runs, so it shows on slow phones too.'],
        ['Risk', 'Thirteen sections are a lot. Hence the menu at the bottom of every screen.'],
      ],
    },
  },
  {
    no: '05',
    name: 'Status report',
    stage: 'Build',
    you: 'Read',
    what: 'Tells you every week what was done, what comes next, what is stuck and what we need from you.',
    sample: {
      rows: [
        ['Week', '52, 2026'],
        ['Done', 'The new design, six new sections, the twelve documents.'],
        ['Next', 'Publishing it.'],
        ['Stuck', 'Nothing.'],
        ['Needed', 'An introduction in Navaneeth’s own words. The one below is ours.'],
      ],
    },
  },
  {
    no: '06',
    name: 'Change request',
    stage: 'Build',
    you: 'Decide',
    what: 'Records each change to the plan with its effect on price and dates, so you can decide before we start on it.',
    sample: {
      rows: [
        ['Change', 'Write the whole page again and add six sections.'],
        ['Why', 'Clients should be able to see how we document our work.'],
        ['Work lost', 'The old drawings. Portraits and photos stay.'],
        ['Price', 'None here. In yours, this line has a number.'],
        ['Decision', 'Yes, 24 Dec 2026.'],
      ],
    },
  },
  {
    no: '07',
    name: 'Test report',
    stage: 'Build',
    you: 'Sign',
    what: 'Shows what we checked, on which devices and browsers, what passed and what is still open.',
    sample: {
      rows: [
        ['Tested', 'R1 to R6, in Chrome, at 14 screen sizes from a folded phone to an ultrawide monitor.'],
        ['Result', 'All passed. If one fails, the page is not published.'],
        ['Not tested', 'Safari, Firefox, and phones you can hold. The sizes are simulated.'],
        ['Look it up', 'The tests and their results are public on GitHub.'],
      ],
      link: ['/blob/main/tests/site.spec.js', 'Read the tests'],
    },
  },
  {
    no: '08',
    name: 'Launch sign-off',
    stage: 'Launch',
    you: 'Sign',
    what: 'One page where you confirm that what was agreed is there, and that we may put it live.',
    sample: {
      rows: [
        ['Version', '3'],
        ['Checked', 'Every test passed, and every link was tried.'],
        ['The way back', 'Every earlier version is kept and can be put online again.'],
        ['Decision', 'Live. You are looking at it.'],
      ],
    },
  },
  {
    no: '09',
    name: 'User guide',
    stage: 'Launch',
    you: 'Keep',
    what: 'Explains the everyday jobs step by step, so your staff can do them on their own.',
    sample: {
      intro: 'To change a text on this page:',
      steps: [
        'On GitHub, open the file src/data/content.js and press the pencil.',
        'Change the words between the quotation marks.',
        'Press “Commit changes”.',
        'Wait a few minutes. The page tests itself and goes online.',
      ],
    },
  },
  {
    no: '10',
    name: 'Handover file',
    stage: 'Hand over',
    you: 'Sign',
    what: 'Gives you the accounts, the code we wrote for you, the signed transfer of rights and a list of the parts made by others, so another developer can take over.',
    sample: {
      rows: [
        ['Code', 'Public on GitHub, with instructions.'],
        ['Hosting', 'GitHub Pages, free of charge. Nothing to renew.'],
        ['By others', 'React, Vite, Tailwind CSS, and two typefaces with an open licence.'],
        ['Copies', 'Every version there ever was, in Git.'],
      ],
      link: ['', 'Open the code'],
    },
  },
  {
    no: '11',
    name: 'Support agreement',
    stage: 'Hand over',
    you: 'Choose',
    what: 'Says what help you get after the launch, for how long, how to ask for it and what costs extra.',
    sample: {
      rows: [
        ['Covered', 'Once a month, new versions of the parts this page is made of are proposed automatically.'],
        ['Safety', 'Each update is tested before anybody accepts it.'],
        ['A problem?', 'Email or WhatsApp, straight to one of us.'],
        ['Extra', 'Nothing here. In yours, this line is filled in before you sign.'],
      ],
    },
  },
  {
    no: '12',
    name: 'Project review',
    stage: 'Hand over',
    you: 'Discuss',
    what: 'Looks back with you at the goals from the brief: what worked, what did not and what to do next.',
    sample: {
      rows: [
        ['Goal reached?', 'Too early to say. This version is new.'],
        ['Went well', 'The portraits survived two redesigns.'],
        ['Next time', 'Write the tests before the design. This time they came after it.'],
        ['May we show it?', 'We just did.'],
      ],
    },
  },
];

/** What has happened to this page so far. The latest one is number 3: a delta with a 3 in it is our name. */
export const history = [
  { rev: '0', date: '10 Dec 2026', what: 'First issue' },
  { rev: '1', date: '23 Dec 2026', what: 'New design with three lights' },
  { rev: '2', date: '24 Dec 2026', what: 'Fits every screen, tests added' },
  { rev: '3', date: '24 Dec 2026', what: 'Written again as code, six new sections' },
];
