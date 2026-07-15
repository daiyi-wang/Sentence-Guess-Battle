import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, guessLetter, challengeSentence, nextQuestion, restartQuestion, winnerText } from '../js/gameEngine.js';
import { maskedTokens, normalizeLetter, normalizeSentence } from '../js/sentenceUtils.js';

const questions = [
  { sentence: "What's twenty-one?", category: 'Punctuation' },
  { sentence: 'A red apple.', category: 'Food' }
];
const game = (extra = {}) => createGame({ names: ['Ada', 'Ben'], questions, totalQuestions: 2, starter: 1, ...extra });

test('sentence masking preserves spaces and punctuation without splitting words', () => {
  const tokens = maskedTokens("What's twenty-one?", {});
  assert.equal(tokens.filter(t => t.type === 'word').length, 2);
  assert.equal(tokens[0].chars.map(c => c.display).join(''), "____'_" );
  assert.equal(tokens[2].chars.map(c => c.display).join(''), '______-___?');
});

test('completed sentence uses one unified answer style', () => {
  const tokens = maskedTokens('A red apple.', { a: 1, r: 2 }, true);
  const letters = tokens.flatMap(token => token.chars).filter(char => char.isLetter);
  assert(letters.every(char => char.player === 'complete'));
});

test('letter input accepts documented speech variants and rejects words', () => {
  assert.equal(normalizeLetter('R'), 'r');
  assert.equal(normalizeLetter('letter r'), 'r');
  assert.equal(normalizeLetter('The letter R'), 'r');
  assert.equal(normalizeLetter('red'), null);
});

test('correct letter reveals every occurrence, scores by count, colors by player, then switches', () => {
  const state = game(); const result = guessLetter(state, 'T');
  assert.equal(result.count, 3); assert.equal(state.players[1].score, 3); assert.equal(state.revealedBy.t, 1); assert.equal(state.currentPlayer, 2);
});

test('new wrong letter adds a mistake, reveals nothing, records owner, and switches', () => {
  const state = game(); const result = guessLetter(state, 'z');
  assert.equal(result.kind, 'miss'); assert.equal(state.players[1].mistakes, 1); assert.deepEqual(state.revealedBy, {}); assert.deepEqual(state.usedLetters.z, { guessedBy: 1, exists: false }); assert.equal(state.currentPlayer, 2);
});

test('first duplicate penalizes without switching and second duplicate switches', () => {
  const state = game(); guessLetter(state, 't'); // now player 2
  const first = guessLetter(state, 't');
  assert.equal(first.kind, 'duplicate'); assert.equal(state.players[2].mistakes, 1); assert.equal(state.currentPlayer, 2); assert.match(state.feedback, /Ada/);
  const second = guessLetter(state, 't');
  assert.equal(second.kind, 'duplicate-again'); assert.equal(state.players[2].mistakes, 2); assert.equal(state.currentPlayer, 1);
});

test('sentence normalization ignores case, whitespace, and punctuation but not word errors', () => {
  assert.equal(normalizeSentence('  ARE there apples?!  '), 'are there apples');
  assert.notEqual(normalizeSentence('Are there some apples?'), normalizeSentence('Are there any apples?'));
});

test('complete sentence challenge awards 10 plus unrevealed letters and ends question', () => {
  const state = game(); guessLetter(state, 't'); // 3 revealed, player 2
  const hiddenBefore = [...state.targetSentence].filter(c => /[a-z]/i.test(c)).length - 3;
  const result = challengeSentence(state, "WHAT'S TWENTY-ONE!!!");
  assert.equal(result.correct, true); assert.equal(result.points, 10 + hiddenBefore); assert.equal(state.completed, true); assert.equal(state.questionHistory.length, 1);
});

test('wrong sentence adds a mistake, does not reveal the answer, and switches', () => {
  const state = game(); const result = challengeSentence(state, "What's twenty-two?");
  assert.equal(result.correct, false); assert.equal(state.players[1].mistakes, 1); assert.equal(state.completed, false); assert.deepEqual(state.revealedBy, {}); assert.equal(state.currentPlayer, 2);
});

test('sixth mistake gives the other player one final challenge; a miss ends the question', () => {
  const state = game();
  for (let i = 0; i < 5; i++) state.players[1].mistakes++;
  guessLetter(state, 'z');
  assert.equal(state.finalChallenge, true); assert.equal(state.currentPlayer, 2); assert.equal(state.completed, false);
  challengeSentence(state, 'wrong answer');
  assert.equal(state.completed, true); assert.equal(state.questionHistory[0].reason, 'final-challenge-missed');
});

test('next question resets mistakes and question score while keeping total score', () => {
  const state = game(); guessLetter(state, 't'); challengeSentence(state, state.targetSentence);
  const total = state.players[1].score + state.players[2].score; assert.equal(nextQuestion(state), true);
  assert.equal(state.players[1].mistakes, 0); assert.equal(state.players[2].mistakes, 0); assert.equal(state.players[1].questionScore, 0); assert.equal(state.players[2].questionScore, 0); assert.equal(state.players[1].score + state.players[2].score, total);
});

test('restart question removes only points earned in the current question', () => {
  const state = game(); state.players[1].score = 10; guessLetter(state, 't'); restartQuestion(state);
  assert.equal(state.players[1].score, 10); assert.equal(state.players[1].questionScore, 0); assert.deepEqual(state.usedLetters, {});
});

test('winner text handles both a winner and a tie', () => {
  const state = game(); assert.equal(winnerText(state), "It's a Tie!"); state.players[2].score = 2; assert.equal(winnerText(state), 'Ben Wins!');
});
