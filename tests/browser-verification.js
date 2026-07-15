import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const baseUrl = process.env.TEST_URL || 'http://127.0.0.1:4185';
fs.mkdirSync('artifacts', { recursive: true });
const errors = [];
const failedRequests = [];
const hasClass = async (locator, name) => assert((await locator.getAttribute('class')).split(/\s+/).includes(name), `Expected ${await locator.getAttribute('class')} to include ${name}`);
const textIs = async (locator, expected) => assert.equal((await locator.innerText()).trim(), expected);
const textHas = async (locator, expected) => assert((await locator.innerText()).includes(expected), `Expected text to contain ${expected}`);

const browser = await chromium.launch({ headless: true, executablePath: process.env.BROWSER_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
await page.addInitScript(() => { Math.random = () => 0; });
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
page.on('requestfailed', request => failedRequests.push(`${request.url()}: ${request.failure()?.errorText}`));
await page.goto(baseUrl);
await page.waitForLoadState('networkidle');
assert(await page.locator('#setup-screen').isVisible());
await textIs(page.locator('#start-game'), 'Start game');
await page.screenshot({ path: 'artifacts/setup-desktop.png', fullPage: true });

await page.locator('#player-1-name').fill('Ada');
await page.locator('#player-2-name').fill('Ben');
await page.locator('#question-count').selectOption('2');
await page.locator('#sentence-bank-input').fill('Are there any apples in the refrigerator?\nA red apple.');
await page.locator('#start-game').click();
assert(await page.locator('#game-screen').isVisible());
await hasClass(page.locator('#player-1-panel'), 'active');
assert.equal(await page.locator('.sentence-word').count(), 7);
await textHas(page.locator('#sentence-board'), '?');
await page.screenshot({ path: 'artifacts/game-start-desktop.png', fullPage: true });

// Confirmation gates scoring.
await page.locator('#guess-letter').click();
await page.locator('#answer-input').fill('The letter R');
await page.locator('#review-answer').click();
assert(await page.locator('#confirmation-panel').isVisible());
await textIs(page.locator('#player-1-score'), '0');
await page.locator('#confirm-answer').click();
await textIs(page.locator('#player-1-score'), '6');
assert.equal(await page.locator('.sentence-character.player1').count(), 6);
await hasClass(page.locator('#player-2-panel'), 'active');

// Miss adds a mistake image and switches.
await page.locator('#guess-letter').click();
await page.locator('#answer-input').fill('X');
await page.locator('#review-answer').click();
await page.locator('#confirm-answer').click();
await textIs(page.locator('#player-2-mistakes'), '1 / 6');
assert(await page.locator('#player-2-robot').isVisible());
await textHas(page.locator('#feedback-message'), 'There is no X');

// First duplicate grants a retry; second duplicate switches.
for (let index = 0; index < 2; index += 1) {
  await page.locator('#guess-letter').click();
  await page.locator('#answer-input').fill('R');
  await page.locator('#review-answer').click();
  await page.locator('#confirm-answer').click();
  if (index === 0) { await hasClass(page.locator('#player-1-panel'), 'active'); await textHas(page.locator('#feedback-message'), 'Ada'); }
}
await textIs(page.locator('#player-1-mistakes'), '2 / 6');
await hasClass(page.locator('#player-2-panel'), 'active');

// Sentence normalization accepts case and punctuation differences.
await page.locator('#challenge-sentence').click();
await page.locator('#answer-input').fill('ARE THERE ANY APPLES IN THE REFRIGERATOR!!!');
await page.locator('#review-answer').click();
const oldScore = Number(await page.locator('#player-2-score').innerText());
await page.locator('#confirm-answer').click();
assert(await page.locator('#summary-dialog').isVisible());
assert(Number(await page.locator('#player-2-score').innerText()) > oldScore);
await textHas(page.locator('#summary-content'), 'Read the sentence together');
await page.screenshot({ path: 'artifacts/question-summary.png', fullPage: true });

// Next question resets mistakes and teacher fallback uses the confirmation path.
const totalBefore = Number(await page.locator('#player-1-score').innerText()) + Number(await page.locator('#player-2-score').innerText());
await page.locator('#next-question').click();
await textIs(page.locator('#question-progress'), 'Question 2 / 2');
await textIs(page.locator('#player-1-mistakes'), '0 / 6');
await textIs(page.locator('#player-2-mistakes'), '0 / 6');
assert.equal(Number(await page.locator('#player-1-score').innerText()) + Number(await page.locator('#player-2-score').innerText()), totalBefore);
await page.locator('#teacher-controls').evaluate(element => { element.open = true; });
await page.locator('#teacher-answer').fill('A');
await page.locator('#teacher-submit').click();
assert(await page.locator('#confirmation-panel').isVisible());
await page.locator('#confirm-answer').click();
await textHas(page.locator('#used-letters'), 'A');

// Fixed question count reaches final results.
await page.locator('#skip-question').click();
assert(await page.locator('#summary-dialog').isVisible());
await page.locator('#next-question').click();
await textHas(page.locator('#summary-content'), 'Game over');
await page.screenshot({ path: 'artifacts/game-over.png', fullPage: true });

// A zero-score round verifies the tie path.
await page.locator('#back-setup').click();
await page.locator('#question-count').selectOption('1');
await page.locator('#start-game').click();
await page.locator('#teacher-controls').evaluate(element => { element.open = true; });
await page.locator('#skip-question').click();
await page.locator('#next-question').click();
await textHas(page.locator('#summary-content'), "It's a Tie!");
await page.locator('#back-setup').click();

// Tablet layout retains controls without horizontal overflow.
await page.setViewportSize({ width: 768, height: 1024 });
await page.locator('#start-game').click();
assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
assert(await page.locator('#guess-letter').isVisible());
assert(await page.locator('#challenge-sentence').isVisible());
await page.screenshot({ path: 'artifacts/game-tablet.png', fullPage: true });

assert.deepEqual(errors, [], `Console errors: ${errors.join('\n')}`);
assert.deepEqual(failedRequests, [], `Failed requests: ${failedRequests.join('\n')}`);
await browser.close();
console.log('Browser acceptance passed: setup, confirmation gate, hit, miss, duplicate retry, sentence challenge, summaries, teacher fallback, tie, responsive layout, and clean console.');
