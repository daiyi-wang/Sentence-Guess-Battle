export const isLetter = char => /^[a-z]$/i.test(char);

export function normalizeLetter(input = '') {
  const cleaned = input.trim().toLowerCase().replace(/[.,!?]/g, '');
  const match = cleaned.match(/^(?:the\s+)?(?:letter\s+)?([a-z])$/i);
  return match ? match[1].toLowerCase() : null;
}

export function normalizeSentence(input = '') {
  return input.toLowerCase().trim().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z0-9'\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function letterCount(sentence, letter) {
  return [...sentence].filter(char => char.toLowerCase() === letter.toLowerCase()).length;
}

export function unrevealedLetterCount(sentence, revealedBy = {}) {
  return [...sentence].filter(char => isLetter(char) && !revealedBy[char.toLowerCase()]).length;
}

export function maskedTokens(sentence, revealedBy = {}, complete = false) {
  return sentence.split(/(\s+)/).map((part, wordIndex) => ({
    type: /^\s+$/.test(part) ? 'space' : 'word',
    key: wordIndex,
    chars: [...part].map((char, index) => {
      const lower = char.toLowerCase();
      const revealed = complete || !isLetter(char) || Boolean(revealedBy[lower]);
      return { char, display: revealed ? char : '_', player: complete && isLetter(char) ? 'complete' : revealedBy[lower] || null, key: index, isLetter: isLetter(char) };
    })
  }));
}
