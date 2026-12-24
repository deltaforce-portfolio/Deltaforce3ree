import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/*
 * R1 to R6 are the requirements list of this page. Visitors can read it on the page itself (document 03 in
 * src/data/documents.js), so when a test changes, the document has to change with it.
 */

// Firefox has no phone mode, so there it is only a small window that can be touched
const TOUCH = { hasTouch: true, isMobile: ({ browserName }, use) => use(browserName !== 'firefox') };
const SCREENS = [
  [280, 653, TOUCH], // folded phone
  [320, 568, TOUCH],
  [344, 882, TOUCH], // folded phone, a tall one
  [360, 640, TOUCH],
  [390, 844, TOUCH], // phone
  [600, 960, TOUCH],
  [717, 512, TOUCH], // unfolded phone
  [844, 390, TOUCH], // phone held sideways
  [768, 1024, TOUCH], // tablet
  [1024, 768],
  [1366, 768], // laptop
  [1440, 2560], // monitor on its side
  [1920, 1080],
  [3440, 1440], // ultrawide
];

/** Runs in the page. Shows every part of it once, so that whatever waits to be seen has started. */
async function scrollThrough() {
  for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight * 0.8) {
    window.scrollTo({ top: y, behavior: 'instant' });
    await new Promise((done) => setTimeout(done, 50));
  }
}

/** Runs in the page. Returns every piece of text that is partly outside the screen, except drawings cut to length. */
function textOffScreen() {
  const drawings = '.plate, .front__drawing, .debugger__rest';
  const found = [];
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const { data, parentElement: parent } = texts.currentNode;
    if (!data.trim() || parent.closest(`.skip-link, ${drawings}`)) continue;
    if (!parent.checkVisibility({ visibilityProperty: true })) continue;
    if (getComputedStyle(parent).clipPath === 'inset(50%)') continue; // only for screen readers
    const range = document.createRange();
    range.selectNodeContents(texts.currentNode);
    const lines = [...range.getClientRects()].filter((line) => line.width > 1);
    const { clientWidth: screen } = document.documentElement;
    if (lines.some((line) => line.left < -1 || line.right > screen + 1)) found.push(data.trim());
  }
  return found;
}

/** Runs in the page. Returns every box that can be pushed sideways, the page itself included. */
function scrollsSideways() {
  const page = document.documentElement;
  return [page, ...document.body.querySelectorAll('*')]
    .filter((box) => box === page || /auto|scroll/.test(getComputedStyle(box).overflowX))
    .filter((box) => box.scrollWidth > box.clientWidth)
    .map((box) => box.outerHTML.slice(0, 120));
}

for (const [width, height, device] of SCREENS) {
  test.describe('R1', () => {
    test.use({ viewport: { width, height }, ...device });

    test(`R1 fits a screen of ${width} by ${height}`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

      await page.goto('./');
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(scrollThrough);
      expect(await page.evaluate(textOffScreen)).toEqual([]);
      expect(await page.evaluate(scrollsSideways)).toEqual([]);

      // The way to us, and the menu with every section in it, are there on every screen
      await expect(page.getByRole('link', { name: 'Start a project' }).last()).toBeInViewport({ ratio: 1 });
      await page.getByRole('button', { name: 'Menu' }).click();
      const files = page.getByRole('navigation', { name: 'Menu' }).getByRole('listitem');
      await expect(files).toHaveCount(14);
      for (const file of await files.all()) {
        await file.scrollIntoViewIfNeeded();
        await expect(file).toBeInViewport({ ratio: 0.9 });
      }
      expect(errors).toEqual([]);
    });
  });
}

test.describe('R2', () => {
  test.use({ javaScriptEnabled: false });

  test('R2 can be read without JavaScript', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // Everything that opens with a click is open: the last document, the last answer, the last project
    await expect(page.getByText('Looks back with you at the goals from the brief')).toBeVisible();
    await expect(page.locator('.questions__answer').last()).toBeVisible();
    await expect(page.locator('.project').last()).toBeVisible();
    for (const portrait of await page.locator('.portrait img').all()) await expect(portrait).toBeVisible();
    // And no buttons that would do nothing
    await expect(page.locator('.section__file').first()).toBeHidden();
  });
});

test('R3 works with the keyboard alone', async ({ page }) => {
  await page.goto('./');

  // Every stop on the way through the page can be seen: on the screen, and not behind the bar at its bottom
  const unseen = [];
  let stops = 0;
  for (; stops < 400; stops++) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(async () => {
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))); // it scrolls there first
      const { activeElement: element } = document;
      if (element === document.body) return null;
      const box = element.getBoundingClientRect();
      const floor = element.closest('.bar') ? window.innerHeight : document.querySelector('.bar').offsetTop;
      return { html: element.outerHTML.slice(0, 160), seen: box.width > 0 && box.bottom > 0 && box.top < floor };
    });
    if (!stop) break;
    if (!stop.seen) unseen.push(stop.html);
  }
  expect(unseen).toEqual([]);
  expect(stops).toBeGreaterThan(60);

  // A section by its name
  await page.keyboard.press('Control+k');
  await page.keyboard.type('docs');
  await page.keyboard.press('Enter');
  await expect(page.locator('#documents')).toBeInViewport();

  // Pull a corner of the triangle, and sign for the first stage
  const corner = page.getByRole('button', { name: /^Praveen, corner at/ });
  const before = await corner.getAttribute('aria-label');
  await corner.press('ArrowRight');
  await expect(corner).not.toHaveAttribute('aria-label', before);
  await page.getByRole('button', { name: 'Sign the scope and the price' }).press('Enter');
  await expect(page.getByText('You signed the scope and the price.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign the design' })).toBeFocused();
});

test('R4 has no accessibility problems', async ({ page }) => {
  const problems = async () => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    return violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`);
  };
  await page.goto('./');
  await page.evaluate(scrollThrough);
  expect(await problems()).toEqual([]);

  await page.getByRole('button', { name: 'Menu' }).click();
  expect(await problems()).toEqual([]);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: /show the code of the section Process/ }).click();
  await expect(page.locator('.source .ln').first()).toBeVisible();
  expect(await problems()).toEqual([]);

  await page.goto('./404.html');
  expect(await problems()).toEqual([]);
});

test('R5 asks nothing of other companies, and stores nothing', async ({ page, context, baseURL }) => {
  const elsewhere = [];
  page.on('request', (request) => {
    const { protocol, origin } = new URL(request.url());
    if (protocol.startsWith('http') && origin !== new URL(baseURL).origin) elsewhere.push(request.url());
  });
  await page.goto('./');
  await page.evaluate(scrollThrough);
  await page.waitForFunction(() => window.delta); // the last thing the page loads by itself
  expect(elsewhere).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});

test("R6 turns the visitor's answers into a finished brief", async ({ page }) => {
  await page.addInitScript(() => {
    window.open = (url) => (window.opened = url); // stays on the page
  });
  await page.goto('./');
  const file = page.locator('.brief');
  await expect(file).toContainText('Still missing: your name, what you need, your idea.');
  await page.getByRole('textbox', { name: 'Your name' }).fill('Asha');
  await page.getByLabel('What do you need?').selectOption('Website');
  await page.getByRole('textbox', { name: 'What should it do, and for whom?' }).fill('A site for my bakery');
  await expect(file).toContainText('Complete. Ready to send.');
  await page.getByRole('button', { name: 'Send it on WhatsApp' }).click();
  const message = decodeURIComponent(await page.evaluate(() => window.opened));
  expect(message).toContain('https://wa.me/');
  expect(message).toContain('From: Asha');
  expect(message).toContain('Wanted: Website');
  expect(message).toContain('A site for my bakery');
});

test('a service chosen further up stands in the brief', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('radio', { name: 'Online shop' }).check();
  await page.getByRole('link', { name: 'Start with an online shop' }).click();
  await expect(page.getByLabel('What do you need?')).toHaveValue('Online shop');
  await expect(page.locator('.brief')).toContainText('Still missing: your name, your idea.');
});

test('a way to start fills in the brief, but never over the words of the visitor', async ({ page }) => {
  await page.goto('./');
  const idea = page.getByLabel('What should it do, and for whom?');
  const start = async (way) => {
    await page.getByRole('radio', { name: way }).check();
    await page.getByRole('link', { name: new RegExp(`^Start this way.*${way}`, 'i') }).click();
  };
  await start('Repair or redesign');
  await expect(idea).toHaveValue('I would like you to look at something we already have.');
  await start('Keep it running');
  await expect(idea).toHaveValue('I am looking for somebody to look after our product.');

  await idea.fill('A booking page for our clinic');
  await start('Build something new');
  await expect(idea).toHaveValue('A booking page for our clinic');
});

test('the backup works out the letters of whoever is away', async ({ page }) => {
  await page.goto('./');
  const letters = page.locator('.backup__column > b');
  const sentence = async () => (await letters.allTextContents()).join('').trim();
  for (const name of ['Praveen', 'Hemanth', 'Navaneeth']) {
    await page.locator('#backup').getByRole('radio', { name }).check();
    await expect.poll(sentence).toBe('Your project goes on, whoever is away today.');
  }
});

test('the triangle is handed over with every change on record', async ({ page }) => {
  await page.goto('./');
  const corner = page.getByRole('button', { name: /^Hemanth, corner at/ });
  await corner.press('ArrowUp');
  await corner.blur();
  const record = page.locator('.handover__yours li');
  await expect(record).toHaveCount(4);
  await expect(record.last()).toContainText('move hemanth 0.05 up');
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Take it with you' }).click(),
  ]);
  expect(file.suggestedFilename()).toBe('triangle.txt');
});

test('the portraits are drawn when they come into view', async ({ page }) => {
  await page.goto('./');
  const canvas = page.locator('.person--navaneeth canvas');
  await canvas.scrollIntoViewIfNeeded();
  const drawn = () =>
    canvas.evaluate((c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((value) => value > 0));
  await expect.poll(drawn).toBe(true);
});

test('all ten hidden files can be found', async ({ page }) => {
  await page.goto('./');
  await page.waitForFunction(() => window.delta);
  const field = page.getByRole('textbox', { name: 'Type the name of a section, or a command' });
  const run = async (line) => {
    if (!(await field.isVisible())) await page.keyboard.press('Control+k');
    await field.fill(line);
    await field.press('Enter');
  };
  const found = (name) => expect(page.locator('.footer__hidden [data-found]', { hasText: `.${name}` })).toHaveCount(1);

  await page.evaluate(() => window.delta());
  await found('console');
  await run('lint main.js');
  await found('semicolon');
  await run('make coffee');
  await found('teapot');
  await run('HELLO WORLD'); // what the code on the ID card says
  await found('qrcode');
  await run('vim');
  await expect(page.getByText('[New File]')).toBeVisible();
  await run(':q!');
  await found('vim');
  await run('rm -rf /');
  await found('backup');
  await run('debug');
  await found('konami');
  await run('sudo make me a website');
  await found('sudo');
  await expect(page.locator('#contact')).toBeInViewport();
  await run('break');
  await page.getByRole('button', { name: 'Continue' }).click();
  await found('breakpoint');
  await page.getByRole('button', { name: 'A moth. Catch it' }).press('Enter');
  await found('moth');
  await expect(page.getByText('You have found all of them.')).toBeVisible();
});
