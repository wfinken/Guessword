const LETTER_STATE_SCORE = {
  absent: 0,
  present: 1,
  correct: 2,
};

export function evaluateGuess(guess, secretWord) {
  const result = Array(5).fill('absent');
  const remainingLetters = secretWord.split('');

  for (let index = 0; index < guess.length; index += 1) {
    if (guess[index] === secretWord[index]) {
      result[index] = 'correct';
      remainingLetters[index] = null;
    }
  }

  for (let index = 0; index < guess.length; index += 1) {
    if (result[index] === 'correct') {
      continue;
    }

    const matchIndex = remainingLetters.indexOf(guess[index]);
    if (matchIndex !== -1) {
      result[index] = 'present';
      remainingLetters[matchIndex] = null;
    }
  }

  return result;
}

export function scoreKeyboard(guesses) {
  return guesses.reduce((accumulator, entry) => {
    entry.evaluation.forEach((state, index) => {
      const letter = entry.word[index];
      const currentState = accumulator[letter];

      if (
        !currentState ||
        LETTER_STATE_SCORE[state] > LETTER_STATE_SCORE[currentState]
      ) {
        accumulator[letter] = state;
      }
    });

    return accumulator;
  }, {});
}
