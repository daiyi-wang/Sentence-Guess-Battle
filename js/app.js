import { imageAssets } from './assets.js';
import { sentenceBank, customSentenceBank } from './sentenceBank.js';
import { maskedTokens } from './sentenceUtils.js';
import { messages } from './feedbackMessages.js';
import { createGame, guessLetter, challengeSentence, finishQuestion, nextQuestion, restartQuestion, revealAllLetters, winnerText } from './gameEngine.js';
import { SpeechInput } from './speechRecognition.js';
import { GameAudio } from './audio.js';

const $ = selector => document.querySelector(selector);
const settingsKey = 'sentenceGuessBattle.settings.v1';
let state = null; let paused = false; let pendingMode = null; let undoState = null;
const saved = JSON.parse(localStorage.getItem(settingsKey) || '{}');
const audio = new GameAudio(saved.muted || false);
const speech = new SpeechInput({ language: saved.language || 'en-US', onStatus: status => setListening(status === 'listening') });

function saveSettings() {
  localStorage.setItem(settingsKey, JSON.stringify({ names: [$('#player-1-name').value, $('#player-2-name').value], count: $('#question-count').value, language: $('#speech-language').value, customBank: $('#sentence-bank-input').value, muted: audio.muted }));
}
function restoreSettings() {
  if (saved.names) { $('#player-1-name').value = saved.names[0]; $('#player-2-name').value = saved.names[1]; }
  if (saved.count) $('#question-count').value = saved.count;
  if (saved.language) $('#speech-language').value = saved.language;
  if (saved.customBank) $('#sentence-bank-input').value = saved.customBank;
  else $('#sentence-bank-input').value = sentenceBank.map(item => item.sentence).join('\n');
  updateSoundButton();
}
function startGame() {
  const custom = customSentenceBank($('#sentence-bank-input').value); const count = Math.min(Number($('#question-count').value), custom.length || sentenceBank.length);
  state = createGame({ names: [$('#player-1-name').value, $('#player-2-name').value], questions: custom.length ? custom : sentenceBank, totalQuestions: count });
  speech.setLanguage($('#speech-language').value); saveSettings(); $('#setup-screen').hidden = true; $('#game-screen').hidden = false; paused = false; undoState = null; resetInteraction(); render();
  if (!speech.supported) setFeedback('Microphone unavailable', messages.speechUnsupported, 'warning');
}
function resetInteraction() { pendingMode = null; $('#capture-panel').hidden = true; $('#confirmation-panel').hidden = true; $('#action-buttons').hidden = false; $('#answer-input').value = ''; $('#teacher-answer').value = ''; }
function startCapture(mode, autoListen = false) {
  if (paused || state.completed) return; pendingMode = mode; state.currentMode = mode; $('#action-buttons').hidden = true; $('#confirmation-panel').hidden = true; $('#capture-panel').hidden = false;
  $('#capture-prompt').textContent = mode === 'letter' ? 'Say one letter.' : state.finalChallenge ? 'Final challenge! Say the complete sentence.' : 'Say the complete sentence.';
  $('#answer-input').placeholder = mode === 'letter' ? 'Example: R or Letter R' : 'Type the complete sentence'; $('#answer-input').focus(); if (autoListen) listen();
}
function setPending(text, mode = pendingMode) {
  if (!text.trim()) { setFeedback('Answer not heard', mode === 'letter' ? messages.invalidLetter : messages.noSpeech, 'warning'); return; }
  pendingMode = mode || 'sentence'; state.currentMode = pendingMode; state.recognizedText = text.trim(); state.pendingConfirmation = true;
  $('#capture-panel').hidden = true; $('#confirmation-panel').hidden = false; $('#recognized-text').textContent = state.recognizedText; $('#confirm-answer').focus();
  setFeedback('Please confirm', `Check the ${pendingMode === 'letter' ? 'letter' : 'sentence'} before it is judged.`, 'neutral');
}
async function listen() {
  if (!speech.supported) { setFeedback('Microphone unavailable', messages.speechUnsupported, 'warning'); return; }
  audio.play('listen');
  try { setPending(await speech.listen()); }
  catch (error) { setListening(false); const text = error.message === 'busy' ? messages.micBusy : error.message === 'unsupported' ? messages.speechUnsupported : messages.noSpeech; setFeedback('Microphone message', text, 'warning'); }
}
function setListening(listening) { $('#listen-button').classList.toggle('listening', listening); $('#listen-button').textContent = listening ? 'Listening…' : 'Start listening'; }
function snapshot() { undoState = structuredClone(state); }
function confirmPending(forcedCorrect = null) {
  if (!state.pendingConfirmation && forcedCorrect === null) return;
  snapshot(); let result;
  if (pendingMode === 'letter' && forcedCorrect === null) result = guessLetter(state, state.recognizedText);
  else result = challengeSentence(state, state.recognizedText || $('#teacher-answer').value, forcedCorrect);
  state.pendingConfirmation = false;
  if (result.reason === 'invalid') { startCapture('letter'); render(); return; }
  audio.play(result.correct ? 'success' : result.kind === 'hit' ? 'hit' : 'warning'); resetInteraction(); render();
  if (result.kind === 'hit') setTimeout(() => { if (state && !state.completed) { state.lastReveal = null; renderSentence(); } }, 850);
  if (state.completed) showQuestionSummary();
  else if (state.finalChallenge) startCapture('sentence');
}
function render() {
  if (!state) return;
  const question = state.questions[state.currentQuestionIndex]; $('#category-label').textContent = question.category || 'Teacher bank';
  $('#question-progress').textContent = `Question ${state.currentQuestionIndex + 1} / ${state.totalQuestions}`; $('#progress-fill').style.width = `${(state.currentQuestionIndex + 1) / state.totalQuestions * 100}%`;
  [1,2].forEach(player => {
    const data = state.players[player]; $(`#player-${player}-display`).textContent = data.name; $(`#player-${player}-score`).textContent = data.score; $(`#player-${player}-mistakes`).textContent = `${data.mistakes} / 6`;
    $(`#player-${player}-panel`).classList.toggle('active', state.currentPlayer === player && !state.completed); renderRobot(player, data.mistakes);
  });
  $('#turn-label').textContent = state.finalChallenge ? `Final challenge — ${state.players[state.currentPlayer].name}` : messages.turn(state.players[state.currentPlayer].name);
  renderSentence(); renderUsedLetters(); setFeedback(state.feedbackType === 'success' ? 'Excellent work!' : state.feedbackType === 'warning' ? 'Try carefully' : state.feedbackType.startsWith('player') ? 'Points scored' : 'Choose an action', state.feedback, state.feedbackType);
  const disabled = paused || state.completed; $('#guess-letter').disabled = disabled || state.finalChallenge; $('#challenge-sentence').disabled = disabled;
  $('#undo-action').disabled = !undoState; $('#sound-toggle').setAttribute('aria-pressed', String(audio.muted)); document.body.classList.toggle('paused', paused);
}
function renderSentence() {
  const board = $('#sentence-board'); board.replaceChildren();
  maskedTokens(state.targetSentence, state.revealedBy, state.completed).forEach(token => {
    if (token.type === 'space') return;
    const word = document.createElement('span'); word.className = 'sentence-word';
    token.chars.forEach(item => { const span = document.createElement('span'); span.className = 'sentence-character'; span.textContent = item.display; if (item.player) span.classList.add(item.player === 'complete' ? 'complete' : `player${item.player}`); if (state.lastReveal && item.char.toLowerCase() === state.lastReveal) span.classList.add('recent'); word.append(span); }); board.append(word);
  });
  board.setAttribute('aria-label', state.completed ? state.targetSentence : 'Sentence with hidden letters'); $('#sentence-meta').textContent = `${[...state.targetSentence].filter(c => /[a-z]/i.test(c)).length} letters • punctuation stays visible`;
}
function renderUsedLetters() {
  const host = $('#used-letters'); host.replaceChildren(); const entries = Object.entries(state.usedLetters);
  if (!entries.length) { host.textContent = 'None yet'; return; }
  entries.sort(([a],[b]) => a.localeCompare(b)).forEach(([letter,data]) => { const tag = document.createElement('span'); tag.className = `used-letter player${data.guessedBy}${data.exists ? '' : ' miss'}`; tag.textContent = `${letter.toUpperCase()} · ${state.players[data.guessedBy].name}`; host.append(tag); });
}
function renderRobot(player, mistakes) {
  const img = $(`#player-${player}-robot`); const fallback = $(`#player-${player}-fallback`); fallback.replaceChildren();
  for (let i=1;i<=6;i++) { const pip=document.createElement('span'); if(i<=mistakes)pip.className='filled'; fallback.append(pip); }
  fallback.setAttribute('aria-label', `${mistakes} of 6 mistakes`);
  const robotStage = Math.min(mistakes + 1, 6);
  img.src = imageAssets.robots[player](robotStage); img.alt = `Player ${player} robot, ${mistakes} of 6 mistakes`; img.hidden = false; fallback.hidden = true;
  img.onerror = () => { img.hidden = true; fallback.hidden = false; };
}
function setFeedback(title, message, type='neutral') { $('#feedback-title').textContent=title; $('#feedback-message').textContent=message; $('#feedback-banner').className=`feedback-banner ${type}`; }
function showQuestionSummary() {
  revealAllLetters(state); render(); const history = state.questionHistory.at(-1); const winner = history.winner ? state.players[history.winner].name : 'No one';
  $('#summary-content').innerHTML = `<div class="summary-inner"><img class="result-art" src="${imageAssets.results.trophy}" alt="Trophy"><p class="eyebrow">Question complete</p><h2>${escapeHtml(state.targetSentence)}</h2><p><strong>${escapeHtml(winner)}</strong> completed this round.</p><div class="summary-scores"><div>${escapeHtml(state.players[1].name)}<strong>${history.scores[1]} pts</strong><span>Total ${history.totals[1]}</span></div><div>${escapeHtml(state.players[2].name)}<strong>${history.scores[2]} pts</strong><span>Total ${history.totals[2]}</span></div></div><p>Used letters: ${history.usedLetters.join(', ').toUpperCase() || 'None'}</p><p>Read the sentence together.</p><div class="summary-actions"><button id="next-question" class="primary-button" type="button">${state.currentQuestionIndex + 1 >= state.totalQuestions ? 'See final scores' : 'Next Sentence'}</button></div></div>`;
  $('#summary-dialog').showModal(); $('#next-question').onclick = advance;
}
function advance() { $('#summary-dialog').close(); if (nextQuestion(state)) { undoState=null; resetInteraction(); render(); } else showGameSummary(); }
function showGameSummary() {
  const outcome=winnerText(state); const tie=state.players[1].score===state.players[2].score; const art=tie?imageAssets.results.tie:imageAssets.results.winner;
  $('#summary-content').innerHTML=`<div class="summary-inner"><img class="result-art" src="${art}" alt="${escapeHtml(outcome)}"><p class="eyebrow">Game over</p><h2>${escapeHtml(outcome)}</h2><div class="summary-scores"><div>${escapeHtml(state.players[1].name)}<strong>${state.players[1].score}</strong></div><div>${escapeHtml(state.players[2].name)}<strong>${state.players[2].score}</strong></div></div><div class="summary-history">${state.questionHistory.map((h,i)=>`<p><strong>${i+1}.</strong> ${escapeHtml(h.question)} — ${h.scores[1]} : ${h.scores[2]}</p>`).join('')}</div><div class="summary-actions"><button id="play-again" class="primary-button" type="button">Play Again</button><button id="back-setup" class="secondary-button" type="button">Return to setup</button></div></div>`;
  $('#summary-dialog').showModal(); audio.play('success'); $('#play-again').onclick=()=>{ $('#summary-dialog').close(); startGame(); }; $('#back-setup').onclick=returnSetup;
}
function returnSetup(){ speech.stop(); if($('#summary-dialog').open)$('#summary-dialog').close(); $('#game-screen').hidden=true; $('#setup-screen').hidden=false; state=null; }
function escapeHtml(value){ const node=document.createElement('span'); node.textContent=value; return node.innerHTML; }
function skipQuestion(reason='skipped'){ snapshot(); finishQuestion(state,null,reason); state.feedback='The correct sentence is shown.'; state.feedbackType='neutral'; showQuestionSummary(); }
function restartWholeGame(){ if(confirm('Restart the whole game and clear all scores?')) startGame(); }
function updateSoundButton(){ $('#sound-toggle').textContent=audio.muted?'Sound off':'Sound on'; $('#sound-toggle').setAttribute('aria-pressed',String(audio.muted)); }

$('#start-game').addEventListener('click',startGame); $('#guess-letter').addEventListener('click',()=>startCapture('letter')); $('#challenge-sentence').addEventListener('click',()=>startCapture('sentence')); $('#listen-button').addEventListener('click',listen);
$('#review-answer').addEventListener('click',()=>setPending($('#answer-input').value)); $('#answer-input').addEventListener('keydown',e=>{if(e.key==='Enter')setPending(e.currentTarget.value)}); $('#cancel-capture').addEventListener('click',()=>{resetInteraction();state.currentMode=null;render()});
$('#confirm-answer').addEventListener('click',()=>confirmPending()); $('#try-again').addEventListener('click',()=>{state.pendingConfirmation=false;state.recognizedText='';startCapture(pendingMode,true)});
$('#sound-toggle').addEventListener('click',()=>{audio.setMuted(!audio.muted);updateSoundButton();saveSettings()});
$('#pause-game').addEventListener('click',()=>{paused=!paused;$('#pause-game').textContent=paused?'Continue game':'Pause game';render()});
$('#switch-player').addEventListener('click',()=>{state.currentPlayer=state.currentPlayer===1?2:1;state.retryAfterDuplicate=false;resetInteraction();render()});
$('#undo-action').addEventListener('click',()=>{if(undoState){state=undoState;undoState=null;resetInteraction();render()}});
$('#retry-listening').addEventListener('click',()=>startCapture(state.currentMode||'letter',true)); $('#show-answer').addEventListener('click',()=>skipQuestion('answer-revealed')); $('#skip-question').addEventListener('click',()=>skipQuestion());
$('#restart-question').addEventListener('click',()=>{if(confirm('Restart this question and remove its points?')){snapshot();restartQuestion(state);resetInteraction();render()}}); $('#restart-game').addEventListener('click',restartWholeGame); $('#return-setup').addEventListener('click',returnSetup);
$('#teacher-submit').addEventListener('click',()=>{const value=$('#teacher-answer').value;const mode=state.currentMode||(/^(?:the\s+)?(?:letter\s+)?[a-z]$/i.test(value.trim())?'letter':'sentence');startCapture(mode);setPending(value,mode)});
$('#mark-correct').addEventListener('click',()=>{pendingMode='sentence';state.currentMode='sentence';confirmPending(true)}); $('#mark-incorrect').addEventListener('click',()=>{pendingMode='sentence';state.currentMode='sentence';confirmPending(false)});
restoreSettings();
