import { useEffect, useState } from 'react';

const PREFIX = 'guessword:';

/** useState that survives a reload. `restore` turns saved data into a safe value. */
export function useSavedState(key, restore) {
  const [value, setValue] = useState(() => {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(PREFIX + key));
    } catch {
      // Private mode or damaged data: start fresh.
    }
    return restore(saved);
  });

  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Storage is full or blocked: the game still works for this visit.
    }
  }, [key, value]);

  return [value, setValue];
}

export function isSavedGame(game) {
  const isWord = (word) => typeof word === 'string' && /^[A-Z]{5}$/.test(word);
  return Boolean(
    game &&
      ['daily', 'free', 'challenge'].includes(game.kind) &&
      isWord(game.secret) &&
      Array.isArray(game.guesses) &&
      game.guesses.every(isWord) &&
      game.maxGuesses >= 4 &&
      game.maxGuesses <= 7 &&
      game.guesses.length <= game.maxGuesses,
  );
}
