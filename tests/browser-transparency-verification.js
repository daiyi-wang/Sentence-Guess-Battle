import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const baseUrl = process.env.TEST_URL || 'http://127.0.0.1:4185';
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.BROWSER_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('console', message => {
  if (message.type() === 'error' && !message.text().includes('404')) errors.push(message.text());
});
await page.goto(baseUrl);
await page.waitForLoadState('networkidle');
await page.locator('#start-game').click();
assert(await page.locator('#game-screen').isVisible());
await page.waitForTimeout(300);
await page.screenshot({ path: 'artifacts/transparency-browser-qa.png', fullPage: true });
assert.deepEqual(errors, []);
await browser.close();
console.log('Transparency browser verification passed.');
