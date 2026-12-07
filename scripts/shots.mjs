// Screenshot runner for The Lanterns of Willow Creek.
// Reads ../shots.json, opens each ?shot= URL in headless Chromium, waits for
// window.__shotReady, and saves a JPEG into ../screenshots/.
// Usage: node shots.mjs [port]   (serve.ts must be running on that port)
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = process.argv[3] ?? join(here, '..');
const port = process.argv[2] ?? '8123';
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
mkdirSync(join(root, 'screenshots'), { recursive: true });

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('console', (m) => { if (m.type() === 'error') console.error('CONSOLE ERROR:', m.text()); });
page.on('pageerror', (e) => console.error('PAGE ERROR:', e.message));

for (const s of shots) {
  const url = `http://127.0.0.1:${port}/${s.query}`;
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  const out = join(root, 'screenshots', s.name);
  await page.screenshot({ path: out, type: 'jpeg', quality: 80 });
  const { size } = await import('node:fs').then((fs) => fs.statSync(out));
  console.log(`${s.name}: ${size} bytes ${size <= 262144 ? '(OK <=256KiB)' : '(TOO BIG!)'}`);
}
await browser.close();
console.log('done');
