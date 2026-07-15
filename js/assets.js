export const imageAssets = {
  background: './images/background/game-background.png',
  logo: './images/logo/sentence-guess-battle-logo.png',
  buttons: {
    guess: './images/buttons/guess-letter-button.png',
    challenge: './images/buttons/challenge-sentence-button.png',
    confirm: './images/buttons/confirm-button.png',
    retry: './images/buttons/try-again-button.png'
  },
  feedback: {
    neutral: './images/feedback/feedback-neutral.png',
    success: './images/feedback/feedback-success.png',
    warning: './images/feedback/feedback-warning.png'
  },
  players: {
    1: './images/players/player-1-avatar.png',
    2: './images/players/player-2-avatar.png'
  },
  robots: {
    1: n => `./images/robots/player-1-mistake-${n}.png`,
    2: n => `./images/robots/player-2-mistake-${n}.png`
  },
  results: {
    gameOver: './images/results/game-over.png',
    winner: './images/results/winner.png',
    tie: './images/results/tie.png',
    trophy: './images/results/trophy.png'
  }
};
