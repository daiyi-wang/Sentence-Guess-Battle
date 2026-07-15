export const messages = {
  turn: name => `${name}'s turn`,
  choose: 'Guess a letter or challenge the complete sentence.',
  invalidLetter: 'Please say one English letter.',
  hit: (letter, count) => `Great! The letter ${letter.toUpperCase()} appears ${count} ${count === 1 ? 'time' : 'times'}.`,
  miss: letter => `There is no ${letter.toUpperCase()} in the sentence. One mistake added.`,
  duplicateHit: (letter, name) => `${letter.toUpperCase()} was already guessed by ${name}. One mistake added. Please try again.`,
  duplicateMiss: letter => `${letter.toUpperCase()} has already been used. One mistake added. Please try again.`,
  duplicateAgain: 'That letter has already been used again. One mistake added. Turn over.',
  challengeSuccess: 'Correct! You completed the sentence.',
  challengeFail: 'Not quite. One mistake added. Try again later!',
  limit: name => `${name} has reached the mistake limit. Final challenge!`,
  speechUnsupported: 'Speech recognition is not supported in this browser. Please use the teacher controls or type the answer.',
  noSpeech: 'No speech was detected. Please try again.',
  micBusy: 'The microphone is busy. Please try again.'
};
