/** Every way the site can look. Three belong to a player, the first one to all three of us. */
export const STYLES = ['common', 'origami', 'minimal', 'comic'];

/** Opens the site for somebody who has picked a style before, so without the opening screen. */
export async function visit(page, style = 'common', path = './') {
  await page.addInitScript((picked) => localStorage.setItem('deltaforce3ree-style', picked), style);
  await page.goto(path);
}
