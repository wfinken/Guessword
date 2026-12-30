const WIN_LINES = {
  1: 'First guess! I have nothing left to teach you.',
  2: 'Two guesses! Somebody check that contestant for wires.',
  3: 'Three! Smooth as my jacket.',
  4: 'Four! That is a proper win.',
  5: 'Five! You had me sweating through my grille.',
  6: 'Six! Cutting it fine, and I love it.',
  7: 'Seven! The producers were reaching for the plug.',
};

const count = (n, noun) => `${n.toLocaleString('en-US')} ${noun}${n === 1 ? '' : 's'}`;

export function openingLine(game, poolSize) {
  const turns = `${game.maxGuesses} guesses`;
  if (game.kind === 'daily') {
    return `Welcome to show ${game.show}! Five letters, ${turns}. Take it away.`;
  }
  if (game.kind === 'challenge') {
    return `A friend picked this one. You get ${turns}. Show them up!`;
  }
  return `${count(poolSize, 'word')} in the drum, ${turns}. Spin one out!`;
}

const SPOKEN_STATES = { correct: 'right spot', present: 'wrong spot', absent: 'not in the word' };

/** The same clues the tiles show, for screen readers. */
export function describeGuess(word, evaluation) {
  return evaluation.map((state, index) => `${word[index]}, ${SPOKEN_STATES[state]}.`).join(' ');
}

/** What the host says after a guess that did not end the game. */
export function guessLine({ evaluation, before, after, turnsLeft }) {
  if (after === 0) {
    return 'I have run out of words that fit. You are on your own!';
  }
  if (turnsLeft === 1) {
    return `Last guess, and ${count(after, 'word')} still fit${after === 1 ? 's' : ''}. No pressure!`;
  }
  if (after === 1) {
    return 'Only one word fits now. Can you find it?';
  }
  const hits = evaluation.filter((state) => state !== 'absent').length;
  if (hits === 0) {
    return `Not a letter! Still, that knocks out ${count(before - after, 'word')}. ${count(after, 'word')} left.`;
  }
  if (before === after) {
    return `That told us nothing new. Still ${count(after, 'word')} left.`;
  }
  if (after <= 10) {
    return `Ooh, getting warm. ${count(after, 'word')} left.`;
  }
  return `Down from ${before.toLocaleString('en-US')} words to ${after.toLocaleString('en-US')}.`;
}

export function endingLine(won, turns, secret) {
  return won ? WIN_LINES[turns] : `It was ${secret}. Hard luck! Give them a hand, folks.`;
}
