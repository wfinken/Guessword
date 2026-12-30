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

export function toEntries(guesses, secretWord) {
  return guesses.map((word) => ({ word, evaluation: evaluateGuess(word, secretWord) }));
}

/** Could `word` still be the secret, given every clue so far? */
export function fitsClues(word, entries, hint) {
  if (hint && word[hint.index] !== hint.letter) {
    return false;
  }
  return entries.every((entry) =>
    evaluateGuess(entry.word, word).every((state, index) => state === entry.evaluation[index]),
  );
}

export function remainingWords(pool, entries, hint) {
  return pool.filter((word) => fitsClues(word, entries, hint));
}

const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth'];

/** Hard mode: returns what the guess gets wrong, or null when it is allowed. */
export function hardModeProblem(guess, entries) {
  for (const { word, evaluation } of entries) {
    for (let index = 0; index < 5; index += 1) {
      if (evaluation[index] === 'correct' && guess[index] !== word[index]) {
        return `Hard mode: the ${ORDINALS[index]} letter has to be ${word[index]}.`;
      }
    }
  }

  for (const { word, evaluation } of entries) {
    const needed = {};
    evaluation.forEach((state, index) => {
      if (state !== 'absent') {
        needed[word[index]] = (needed[word[index]] ?? 0) + 1;
      }
    });
    for (const [letter, count] of Object.entries(needed)) {
      if (guess.split(letter).length - 1 < count) {
        return count > 1
          ? `Hard mode: use ${letter} ${count === 2 ? 'twice' : `${count} times`}.`
          : `Hard mode: your guess has to use ${letter}.`;
      }
    }
  }

  return null;
}

/** The lifeline: the leftmost letter that has not been placed yet. */
export function findHint(entries, secretWord) {
  for (let index = 0; index < 5; index += 1) {
    if (!entries.some((entry) => entry.evaluation[index] === 'correct')) {
      return { index, letter: secretWord[index] };
    }
  }
  return null;
}

export function gameStatus(game) {
  if (game.guesses.at(-1) === game.secret) {
    return 'won';
  }
  return game.guesses.length >= game.maxGuesses ? 'lost' : 'playing';
}
