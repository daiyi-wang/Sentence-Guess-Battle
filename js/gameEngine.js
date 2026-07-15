import { isLetter, letterCount, normalizeLetter, normalizeSentence, unrevealedLetterCount } from './sentenceUtils.js';
import { messages } from './feedbackMessages.js';

const otherPlayer = player => player === 1 ? 2 : 1;
const cleanName = (name, fallback) => String(name || '').trim().slice(0, 18) || fallback;

export function createGame({ names = ['Student 1', 'Student 2'], questions, totalQuestions = 5, starter } = {}) {
  const bank = (questions || []).filter(q => q?.sentence?.trim());
  if (!bank.length) throw new Error('At least one sentence is required.');
  const count = Math.max(1, Math.min(Number(totalQuestions) || 1, bank.length));
  const first = starter || (Math.random() < 0.5 ? 1 : 2);
  const state = {
    status: 'playing', currentQuestionIndex: 0, totalQuestions: count, questions: bank.slice(0, count), currentPlayer: first,
    questionStarter: first, currentMode: null, targetSentence: '', revealedBy: {}, usedLetters: {}, recognizedText: '',
    pendingConfirmation: false, retryAfterDuplicate: false, finalChallenge: false, completed: false, feedback: messages.choose,
    feedbackType: 'neutral', lastReveal: null, questionHistory: [],
    players: {
      1: { name: cleanName(names[0], 'Student 1'), score: 0, questionScore: 0, mistakes: 0, color: 'player1' },
      2: { name: cleanName(names[1], 'Student 2'), score: 0, questionScore: 0, mistakes: 0, color: 'player2' }
    }
  };
  loadQuestion(state, 0);
  return state;
}

export function loadQuestion(state, index) {
  const question = state.questions[index];
  state.currentQuestionIndex = index; state.targetSentence = question.sentence; state.revealedBy = {}; state.usedLetters = {};
  state.currentMode = null; state.recognizedText = ''; state.pendingConfirmation = false; state.retryAfterDuplicate = false;
  state.finalChallenge = false; state.completed = false; state.lastReveal = null; state.feedbackType = 'neutral';
  state.players[1].mistakes = 0; state.players[2].mistakes = 0; state.players[1].questionScore = 0; state.players[2].questionScore = 0;
  state.currentPlayer = state.questionStarter; state.feedback = messages.choose;
}

function switchTurn(state) { state.currentPlayer = otherPlayer(state.currentPlayer); state.currentMode = null; state.retryAfterDuplicate = false; }
function addMistake(state, player = state.currentPlayer) { state.players[player].mistakes = Math.min(6, state.players[player].mistakes + 1); }
function checkLimit(state, punishedPlayer) {
  if (state.players[punishedPlayer].mistakes < 6) return false;
  state.currentPlayer = otherPlayer(punishedPlayer); state.finalChallenge = true; state.currentMode = 'sentence';
  state.feedback = messages.limit(state.players[punishedPlayer].name); state.feedbackType = 'warning'; return true;
}

export function guessLetter(state, rawInput) {
  if (state.status !== 'playing' || state.completed || state.finalChallenge) return { valid: false, reason: 'unavailable' };
  const letter = normalizeLetter(rawInput);
  if (!letter) { state.feedback = messages.invalidLetter; state.feedbackType = 'warning'; return { valid: false, reason: 'invalid' }; }
  const player = state.currentPlayer;
  const used = state.usedLetters[letter];
  if (used) {
    addMistake(state, player);
    if (state.retryAfterDuplicate) {
      state.feedback = messages.duplicateAgain; state.feedbackType = 'warning';
      if (!checkLimit(state, player)) switchTurn(state);
      return { valid: true, kind: 'duplicate-again', switched: !state.finalChallenge };
    }
    state.retryAfterDuplicate = true;
    state.feedback = used.exists ? messages.duplicateHit(letter, state.players[used.guessedBy].name) : messages.duplicateMiss(letter);
    state.feedbackType = 'warning'; checkLimit(state, player);
    return { valid: true, kind: 'duplicate', switched: false };
  }
  const count = letterCount(state.targetSentence, letter);
  state.usedLetters[letter] = { guessedBy: player, exists: count > 0 };
  state.retryAfterDuplicate = false;
  if (count > 0) {
    state.revealedBy[letter] = player; state.players[player].score += count; state.players[player].questionScore += count;
    state.lastReveal = letter; state.feedback = messages.hit(letter, count); state.feedbackType = `player${player}`; switchTurn(state);
    return { valid: true, kind: 'hit', count, points: count, switched: true };
  }
  addMistake(state, player); state.feedback = messages.miss(letter); state.feedbackType = 'warning';
  if (!checkLimit(state, player)) switchTurn(state);
  return { valid: true, kind: 'miss', count: 0, points: 0, switched: !state.finalChallenge };
}

export function challengeSentence(state, rawInput, forcedCorrect = null) {
  if (state.status !== 'playing' || state.completed) return { valid: false, reason: 'unavailable' };
  const player = state.currentPlayer;
  const correct = forcedCorrect === null ? normalizeSentence(rawInput) === normalizeSentence(state.targetSentence) : Boolean(forcedCorrect);
  if (correct) {
    const hidden = unrevealedLetterCount(state.targetSentence, state.revealedBy); const points = 10 + hidden;
    state.players[player].score += points; state.players[player].questionScore += points;
    state.feedback = `${messages.challengeSuccess} Sentence bonus: 10 + ${hidden} = ${points} points.`; state.feedbackType = 'success';
    finishQuestion(state, player, 'correct'); return { valid: true, correct: true, points, hidden };
  }
  addMistake(state, player); state.feedback = messages.challengeFail; state.feedbackType = 'warning';
  if (state.finalChallenge) { finishQuestion(state, null, 'final-challenge-missed'); }
  else if (!checkLimit(state, player)) switchTurn(state);
  return { valid: true, correct: false, points: 0 };
}

export function finishQuestion(state, winner = null, reason = 'teacher') {
  state.completed = true; state.currentMode = null; state.finalChallenge = false;
  state.questionHistory.push({
    question: state.targetSentence, winner, reason,
    scores: { 1: state.players[1].questionScore, 2: state.players[2].questionScore },
    totals: { 1: state.players[1].score, 2: state.players[2].score }, usedLetters: Object.keys(state.usedLetters).sort()
  });
}

export function nextQuestion(state) {
  if (!state.completed) return false;
  if (state.currentQuestionIndex + 1 >= state.totalQuestions) { state.status = 'gameover'; return false; }
  state.questionStarter = otherPlayer(state.questionStarter); loadQuestion(state, state.currentQuestionIndex + 1); return true;
}

export function restartQuestion(state) {
  state.players[1].score -= state.players[1].questionScore; state.players[2].score -= state.players[2].questionScore;
  loadQuestion(state, state.currentQuestionIndex);
}

export function revealAllLetters(state) {
  for (const char of state.targetSentence) if (isLetter(char) && !state.revealedBy[char.toLowerCase()]) state.revealedBy[char.toLowerCase()] = 'complete';
}

export function winnerText(state) {
  const [a, b] = [state.players[1], state.players[2]];
  return a.score === b.score ? "It's a Tie!" : `${a.score > b.score ? a.name : b.name} Wins!`;
}
