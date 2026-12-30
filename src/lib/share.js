import { evaluateGuess, gameStatus } from './game.js';

// Challenge links carry the word scrambled, so the address bar does not give it
// away. This hides the word from a glance; it is not encryption.
const SPACE = 26 ** 5;
const MULTIPLIER = 7_368_787;
const OFFSET = 1_974_111;

function inverse(value, modulus) {
  let [r0, r1, t0, t1] = [modulus, value, 0, 1];
  while (r1 > 0) {
    const q = Math.floor(r0 / r1);
    [r0, r1] = [r1, r0 - q * r1];
    [t0, t1] = [t1, t0 - q * t1];
  }
  return (t0 + modulus) % modulus;
}

const UNMULTIPLIER = BigInt(inverse(MULTIPLIER, SPACE));

export function encodeChallenge(word, maxGuesses) {
  const value = [...word].reduce((total, letter) => total * 26 + letter.charCodeAt(0) - 65, 0);
  const scrambled = (value * MULTIPLIER + OFFSET) % SPACE;
  return `${scrambled.toString(36).padStart(5, '0')}${maxGuesses}`;
}

export function decodeChallenge(code) {
  if (!/^[0-9a-z]{5}[4-7]$/.test(code)) {
    return null;
  }
  const scrambled = parseInt(code.slice(0, 5), 36);
  if (scrambled >= SPACE) {
    return null;
  }
  let value = Number(
    (BigInt((scrambled - OFFSET + SPACE) % SPACE) * UNMULTIPLIER) % BigInt(SPACE),
  );
  let word = '';
  for (let i = 0; i < 5; i += 1) {
    word = String.fromCharCode(65 + (value % 26)) + word;
    value = Math.floor(value / 26);
  }
  return { word, maxGuesses: Number(code[5]) };
}

export function readChallenge(hash) {
  const match = /^#play=(.+)$/.exec(hash);
  return match ? decodeChallenge(match[1]) : null;
}

const SQUARES = { correct: '🟩', present: '🟨', absent: '⬛' };

export function shareText(game, baseUrl) {
  const score = gameStatus(game) === 'won' ? game.guesses.length : 'X';
  const extras = [game.hard && 'hard mode', game.hint && 'one lifeline'].filter(Boolean);
  const title = `GuessWord${game.kind === 'daily' ? ` show ${game.show}` : ''}: ${score}/${game.maxGuesses}`;
  const grid = game.guesses.map((word) =>
    evaluateGuess(word, game.secret)
      .map((state) => SQUARES[state])
      .join(''),
  );
  return [
    extras.length ? `${title} (${extras.join(', ')})` : title,
    ...grid,
    game.kind === 'daily'
      ? baseUrl
      : `Try my word: ${baseUrl}#play=${encodeChallenge(game.secret, game.maxGuesses)}`,
  ].join('\n');
}

export async function shareResult(text) {
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch (error) {
      if (error.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}
