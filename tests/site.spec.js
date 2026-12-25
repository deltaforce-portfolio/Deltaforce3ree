import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { STYLES, visit } from './visit.js';

/* The things that are easy to break without noticing: other styles, other screen sizes, accessibility, the buttons. */

const SCREENS = [
  [280, 653], // folded phone
  [320, 568],
  [344, 882], // folded phone, a tall one
  [360, 640],
  [390, 844], // phone
  [600, 960],
  [717, 512], // unfolded phone
  [844, 390], // phone held sideways
  [768, 1024], // tablet
  [1024, 768],
  [1366, 768], // laptop
  [1440, 2560], // monitor on its side
  [1920, 1080],
  [3440, 1440], // ultrawide
];

/** Runs in the page. Returns every piece of text that is partly outside the screen. */
function textOffScreen() {
  const found = [];
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const { data, parentElement: parent } = texts.currentNode;
    if (!data.trim() || parent.closest('.skip-link, .hero__front')) continue;
    if (!parent.checkVisibility({ visibilityProperty: true })) continue;
    if (getComputedStyle(parent).clipPath === 'inset(50%)') continue; // only for screen readers
    const range = document.createRange();
    range.selectNodeContents(texts.currentNode);
    const lines = [...range.getClientRects()].filter((line) => line.width > 1);
    if (lines.some((line) => line.left < -1 || line.right > window.innerWidth + 1)) found.push(data.trim());
  }
  return found;
}

for (const style of STYLES) {
  test.describe(`in the ${style} style`, () => {
    for (const [width, height] of SCREENS) {
      test(`fits a screen of ${width} by ${height}`, async ({ page }) => {
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));

        await page.setViewportSize({ width, height });
        await visit(page, style);
        await page.evaluate(() => document.fonts.ready);

        expect(await page.evaluate(textOffScreen)).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        await expect(page.locator('.hero__actions .btn')).toBeInViewport({ ratio: 1 });
        for (const lamp of await page.locator('.lamp').all()) await expect(lamp).toBeInViewport({ ratio: 1 });

        // At the end of the page the last corner has folded down
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
        await expect(page.locator('.corner--hemanth > div')).toHaveCSS('opacity', '1');

        await page.getByRole('button', { name: 'Menu' }).click();
        // Less than 1, because the corners of these triangles are cut off a little
        for (const link of await page.locator('.menu__cell a').all()) await expect(link).toBeInViewport({ ratio: 0.9 });

        expect(errors).toEqual([]);
      });
    }

    test('has no accessibility problems', async ({ page }) => {
      const problems = async () => {
        const { violations } = await new AxeBuilder({ page }).analyze();
        return violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`);
      };
      await visit(page, style);
      expect(await problems()).toEqual([]);
      await page.getByRole('button', { name: 'Menu' }).click();
      expect(await problems()).toEqual([]);
      await page.goto('./404.html');
      expect(await problems()).toEqual([]);
    });

    test('the menu leads to a section', async ({ page }) => {
      await visit(page, style);
      await page.getByRole('button', { name: 'Menu' }).click();
      const menu = page.getByRole('dialog', { name: 'Menu' });
      await menu.getByRole('link', { name: 'Skills' }).click();
      await expect(menu).toBeHidden();
      await expect(page.locator('#skills')).toBeInViewport();
    });

    test('one of us switches off for the whole site, and on again', async ({ page }) => {
      await visit(page, style);
      const inHero = page.locator('.lamp--praveen');
      await page.locator('.person--praveen .bulb').click();
      await expect(inHero).toHaveAttribute('aria-pressed', 'false');
      await page.locator('.lights-note button').click();
      await expect(inHero).toHaveAttribute('aria-pressed', 'true');
      await inHero.click();
      await expect(inHero).toHaveAttribute('aria-pressed', 'false');
      // The first screen says so in its own words, so the note must not lie on top of them
      const covered = () => {
        const { x, y, width, height } = document.querySelector('.lights-note p').getBoundingClientRect();
        return !document.elementFromPoint(x + width / 2, y + height / 2)?.closest('.lights-note');
      };
      await expect.poll(() => page.evaluate(covered)).toBe(true);
    });

    test('the form writes the message for WhatsApp', async ({ page }) => {
      await page.addInitScript(() => {
        window.open = (url) => (window.opened = url); // stays on the page
      });
      await visit(page, style);
      await page.getByRole('textbox', { name: 'Your name' }).fill('Asha');
      await page.getByLabel('What do you need?').selectOption({ index: 1 });
      await page.getByRole('textbox', { name: 'Your idea' }).fill('A site for my bakery');
      await page.getByRole('button', { name: 'Send on WhatsApp' }).click();
      const message = decodeURIComponent(await page.evaluate(() => window.opened));
      expect(message).toContain('https://wa.me/');
      expect(message).toContain("I'm Asha.");
      expect(message).toContain('A site for my bakery');
    });
  });
}

test("the team's circles also show for whoever starts further down the page", async ({ page }) => {
  await visit(page);
  const circles = page.locator('.team__circles');
  const drawn = () =>
    circles.evaluate((c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(Boolean));
  expect(await drawn()).toBe(false);
  await page
    .locator('.person--navaneeth')
    .evaluate((card) => card.scrollIntoView({ block: 'end', behavior: 'instant' }));
  await expect.poll(drawn).toBe(true);
});

test('the Tab key finds the links in the last corner before it has folded', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await visit(page);
  await page.locator('.corner--praveen a').last().focus();
  await page.keyboard.press('Tab');
  const link = page.locator('.corner--hemanth a').first();
  await expect(link).toBeFocused();
  expect(await link.evaluate((el) => getComputedStyle(el.closest('.corner > div')).opacity)).toBe('1');
  await expect(link).toBeInViewport({ ratio: 1 });
});

test("Praveen's cloud puts itself in order, and does so again after a click", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await visit(page, 'minimal');
  const lost = async () => Number((await page.locator('.cloud__count b').textContent()).replace(',', ''));
  await expect.poll(lost).toBeGreaterThan(1000);
  await expect.poll(lost).toBe(0);
  await page.locator('.hero').dispatchEvent('click', { clientX: 1000, clientY: 400 });
  await expect.poll(lost).toBeGreaterThan(1000);
  await page.waitForTimeout(1500);
  expect(await lost()).toBe(0);
});

test("Praveen's crossword fills in with every question, and its squares open them too", async ({ page }) => {
  await visit(page, 'minimal');
  const known = page.locator('.crossword__cell[data-known] .crossword__letter');
  const questions = page.locator('.faq__list button');
  await expect(known).toHaveCount(0);
  for (const [i, word] of ['QUOTE', 'SCHEDULE', 'IDEA', 'YES', 'THREE', 'SUPPORT'].entries()) {
    await questions.nth(i).click();
    await expect(page.locator('.crossword__cell[data-on]')).toHaveCount(word.length);
    const letters = await page.locator('.crossword__cell[data-on] .crossword__letter').allTextContents();
    expect(letters.join('')).toBe(word);
  }
  await expect(known).toHaveCount(await page.locator('.crossword__cell').count()); // what is in ink stays
  await expect(page.locator('.crossword p')).toHaveText(/^Solved/);
  await page.locator('.crossword__cell').filter({ hasText: 'Q' }).click();
  await expect(questions.first()).toHaveAttribute('aria-expanded', 'true');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('everything can still be read', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('.select')).toBeHidden(); // nothing could close it
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.faq__list p').last()).toBeVisible();
    await expect(page.locator('.projects__details article').last()).toBeVisible();
  });
});
