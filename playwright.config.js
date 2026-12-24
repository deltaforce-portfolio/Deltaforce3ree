import { defineConfig } from '@playwright/test';

const url = 'http://localhost:4174/Deltaforce3ree/';

// `npm test` builds the site, serves it and opens it in the Chrome that is already on the computer.
// `npm run test:browsers` does the same in Firefox and in WebKit, the engine of Safari, and gets them first.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  timeout: 60_000, // the keyboard test makes more than a hundred stops
  use: {
    baseURL: url,
    contextOptions: { reducedMotion: 'reduce' }, // no animations to wait for
  },
  projects: [
    {
      name: 'chrome',
      // Scrollbars take room, as they do on a visitor's computer
      use: { channel: 'chrome', launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } },
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'safari', use: { browserName: 'webkit' } },
  ],
  webServer: { command: 'npm run build && npm run preview -- --port 4174 --strictPort', url },
});
