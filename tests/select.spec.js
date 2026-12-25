import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { visit } from './visit.js';

/* The opening screen, where the visitor picks one of us and with that the style of the whole site. */

const PLAYERS = [
  ['Hemanth', 'origami'],
  ['Praveen', 'minimal'],
  ['Navaneeth', 'comic'],
];
const screenOf = (page) => page.getByRole('dialog', { name: 'Choose your player' });
const html = (page) => page.locator('html');
/** Which part of the section lies in the middle of the screen: 0 its top, 1 its end */
const placeIn = (page, section) =>
  page.locator(section).evaluate((el) => {
    const { top, height } = el.getBoundingClientRect();
    return (window.innerHeight / 2 - top) / height;
  });

for (const [i, [name, style]] of PLAYERS.entries()) {
  test(`playing as ${name} turns the site ${style}, also on the next visit`, async ({ page }) => {
    await page.goto('./');
    await expect(screenOf(page)).toBeVisible();
    await page.getByRole('button', { name: `Play as ${name}` }).click();
    await expect(screenOf(page)).toBeHidden();
    await expect(html(page)).toHaveAttribute('data-style', style);

    await page.reload();
    await expect(html(page)).toHaveAttribute('data-style', style);
    await expect(screenOf(page)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Change player' })).toContainText(name);
  });

  test(`the ${i + 1} key picks ${name}`, async ({ page }) => {
    await page.goto('./');
    await expect(screenOf(page)).toBeFocused();
    await page.keyboard.press(String(i + 1));
    await expect(screenOf(page)).toBeHidden();
    await expect(html(page)).toHaveAttribute('data-style', style);
  });
}

test('all three together, or the Escape key, give the style we share', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Take all three of us' }).click();
  await expect(screenOf(page)).toBeHidden();
  await expect(html(page)).toHaveAttribute('data-style', 'common');

  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(screenOf(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(screenOf(page)).toBeHidden();
  await expect(html(page)).toHaveAttribute('data-style', 'common');
});

test('the button in the menu bar changes the player and keeps your place on the page', async ({ page }) => {
  await visit(page, 'origami');
  await page.locator('#skills').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Change player' }).click();
  await page.getByRole('button', { name: 'Keep Hemanth' }).click();
  await expect(html(page)).toHaveAttribute('data-style', 'origami');

  await page.locator('#skills').evaluate((skills) => skills.scrollIntoView({ behavior: 'instant' }));
  const place = await placeIn(page, '#skills');
  await page.getByRole('button', { name: 'Change player' }).click();
  await page.getByRole('button', { name: 'Play as Praveen' }).click();
  await expect(html(page)).toHaveAttribute('data-style', 'minimal');
  await expect.poll(() => placeIn(page, '#skills')).toBeCloseTo(place, 2);
});

test('with animations, a double click counts once and presses nothing underneath', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await expect(screenOf(page)).toBeFocused();
  await page.getByRole('button', { name: 'Play as Praveen' }).dblclick({ force: true });
  await expect(screenOf(page)).toBeHidden();
  await expect(html(page)).toHaveAttribute('data-style', 'minimal');
  await expect(page.locator('.lamp[aria-pressed="true"]')).toHaveCount(3);
  expect(errors).toEqual([]);
});

for (const [name, style] of PLAYERS) {
  test(`a link to a section still leads there for whoever has played as ${name} before`, async ({ page }) => {
    await visit(page, style, './#contact');
    await expect(page.getByRole('button', { name: 'Change player' })).toContainText(name);
    await expect.poll(() => page.locator('#contact').evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(120);
  });
}

test.describe('while React is still on its way', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/assets/*.js', (route) => route.abort());
  });

  test('whoever comes back sees neither the opening screen nor another style', async ({ page }) => {
    await visit(page, 'comic');
    await expect(html(page)).toHaveAttribute('data-style', 'comic');
    await expect(page.locator('.select')).toBeHidden();
    await expect(page.locator('.hero__wall')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('the opening screen already works', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('button', { name: 'Play as Praveen' }).click();
    await expect(html(page)).toHaveAttribute('data-style', 'minimal');
    await expect(page.locator('.select')).toBeHidden();

    await page.unroute('**/assets/*.js');
    await page.reload();
    await expect(page.getByRole('button', { name: 'Change player' })).toContainText('Praveen');
    await expect(page.locator('.select')).toBeHidden();
  });
});

for (const [width, height] of [[280, 653], [390, 844], [768, 1024], [844, 390], [1366, 650], [1920, 1080]]) {
  test(`the opening screen fits ${width} by ${height} and has no accessibility problems`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await page.evaluate(() => document.fonts.ready);
    expect(await screenOf(page).evaluate((screen) => screen.scrollWidth)).toBe(width);
    for (const { name, right, room } of await page.locator('.player').evaluateAll((panels) =>
      panels.map((panel) => {
        const parts = [...panel.querySelectorAll('.player__name, .player__pick, dd')];
        return {
          name: panel.querySelector('.player__name').textContent,
          right: Math.max(...parts.map((part) => part.getBoundingClientRect().right)),
          room: panel.getBoundingClientRect().right,
        };
      }),
    )) {
      expect(right, name).toBeLessThan(room);
    }
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
  });
}
