// Makes the icons and the link-preview image in public/. Run it from anywhere after changing the logo
// (public/favicon.svg), the triangle or the headline: node scripts/images.mjs
// It draws them in the Chrome that is already on the computer, like `npm test`.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { SIZE, pour, ramp, toCode } from '../src/components/Triangle/triangle.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFile(`${root}${path}`, 'utf8');
const logo = await read('public/favicon.svg');
const font = (await readFile(`${root}src/fonts/jetbrains-mono.woff2`)).toString('base64');
const code = `${(await read('src/components/Triangle/triangle.js')).replace(/\s+/g, ' ')} `;

const browser = await chromium.launch({ channel: 'chrome' });

async function draw(width, height, html, { transparent = false } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: 'light' });
  await page.setContent(`<style>*{margin:0;box-sizing:border-box}html{color-scheme:only light}</style>${html}`);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ omitBackground: transparent });
  await page.close();
  return png;
}

/** The logo, `share` of the icon wide, on `ground`. Icons for phones get cropped at the edges, so they need room. */
const icon = (size, share = 1, ground = '') =>
  draw(
    size,
    size,
    `<div style="display:grid;place-items:center;height:100vh;background:${ground || 'none'}">
      <div style="width:${share * 100}vw;height:${share * 100}vw">${logo.replace('<svg', '<svg width="100%" height="100%"')}</div>
    </div>`,
    { transparent: !ground },
  );

/** An .ico file is a short table of contents, followed by the pictures themselves. */
function ico(pictures) {
  const head = Buffer.alloc(6 + 16 * pictures.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pictures.length, 4);
  let at = head.length;
  pictures.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i;
    head.writeUInt8(size, entry);
    head.writeUInt8(size, entry + 1);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(png.length, entry + 8);
    head.writeUInt32LE(at, entry + 12);
    at += png.length;
  });
  return Buffer.concat([head, ...pictures.map(({ png }) => png)]);
}

// As it stands when the page is opened, with its own code on it (see useTriangle.js and Triangle.jsx)
const points = [[404, 34], [962, 602], [38, 742]];
function triangle() {
  const corners = points.map((point) => point.join()).join(' ');
  const colours = ['#ff3b26', '#1fd97b', '#3f63ff'];
  const safe = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return `<svg viewBox="0 0 ${SIZE.width} ${SIZE.height}" width="800">
    ${colours
      .map((colour, i) => {
        const { x1, y1, x2, y2 } = ramp(points, i);
        return `<linearGradient id="c${i}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
          <stop stop-color="#000"/><stop offset=".53" stop-color="${colour}"/></linearGradient>`;
      })
      .join('')}
    <g style="isolation:isolate">
      <polygon points="${corners}"/>
      ${colours.map((_, i) => `<polygon points="${corners}" fill="url(#c${i})" style="mix-blend-mode:screen"/>`).join('')}
    </g>
    <g fill="#14171d" font-size="17" font-weight="600" dominant-baseline="central">
      ${pour(points, code, { width: 10.2, height: 19 })
        .map(({ x, y, text }) => `<text x="${x}" y="${y}" xml:space="preserve">${safe(text)}</text>`)
        .join('')}
    </g>
  </svg>`;
}

const digits = (point) => toCode(point).map((n) => `<b>${n.toFixed(2).padStart(5)}</b>`).join(', ');
const program = `draw([
  [${digits(points[0])}, <i style="color:#ff7561">praveen</i>],
  [${digits(points[1])}, <i style="color:#46cf89">hemanth</i>],
  [${digits(points[2])}, <i style="color:#8ba5ff">navaneeth</i>],
]);`;
const preview = `<style>
    @font-face { font-family: Code; font-weight: 400 800; src: url(data:font/woff2;base64,${font}) }
    body { position: relative; height: 100vh; overflow: hidden; background: #14171d; color: #fff; font: 500 24px/1.5 Code; font-variant-ligatures: none }
    .triangle { position: absolute; top: 14px; right: 24px }
    h1 { position: absolute; left: 64px; top: 60px; font-size: 58px; font-weight: 800; line-height: 1.06; letter-spacing: -.045em }
    h1 i { display: inline-block; width: .52em; height: .95em; margin-left: .16em; background: #ffe14a; vertical-align: -.16em }
    pre { position: absolute; left: 64px; bottom: 124px; font: 500 21px/1.5 Code }
    pre b { color: #ffe14a } pre i { font-style: normal; font-weight: 700 }
    .bar { position: absolute; inset: auto 0 0; display: flex; height: 84px; align-items: center; gap: 22px; padding: 0 64px; background: #fff; color: #14171d; font-weight: 800; letter-spacing: -.03em; font-size: 28px }
    .bar svg { width: 52px }
    .bar span { margin-left: auto; font-weight: 500 }
  </style>
  <div class="triangle">${triangle()}</div>
  <h1>Three developers.<br>Everything<br>in writing.<i></i></h1>
  <pre>${program}</pre>
  <div class="bar">${logo}Deltaforce3ree<span>websites, web apps, mobile apps</span></div>`;

const MARK = '#ffe14a';
const files = {
  'favicon.ico': ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, png: await icon(size) })))),
  'apple-touch-icon.png': await icon(180, 0.72, MARK),
  'icon-192.png': await icon(192, 0.76, MARK),
  'icon-512.png': await icon(512, 0.76, MARK),
  'icon-maskable-512.png': await icon(512, 0.56, MARK),
  'og-image.png': await draw(1200, 630, preview),
};
await browser.close();
for (const [name, content] of Object.entries(files)) {
  await writeFile(`${root}public/${name}`, content);
  console.log(`public/${name}  ${(content.length / 1024).toFixed(1)} kB`);
}
