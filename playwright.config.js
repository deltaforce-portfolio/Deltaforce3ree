import { defineConfig } from '@playwright/test';

const url = 'http://localhost:4174/Deltaforce3ree/';

// `npm test` builds the site, serves it and opens it in the Chrome that is already on the computer.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: url,
    channel: 'chrome',
    contextOptions: { reducedMotion: 'reduce' }, // no animations to wait for
  },
  webServer: { command: 'npm run build && npm run preview -- --port 4174 --strictPort', url },
});
