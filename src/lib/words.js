import { mulberry32 } from './random.js';

// shared/words.json is ordered roughly from everyday to obscure, so the front
// of the list makes a fair pool of secrets.
const COMMON_CUTOFF = 2600;

// Always accepted as guesses, but never picked as the secret word.
const NEVER_SECRET = new Set(
  (
    'abort asses balls bimbo bitch boner boobs booby booty busty butts cocks cocky coons craps crone cunts ' +
    'dagos darky dicks dicky dildo dykes enema erect fagot farts fucks gayer gimpy gipsy gooks goyim gyppy ' +
    'gypsy homos honky horny humps injun japan kikes kinky kraut limey lynch mammy micks negro noose nymph ' +
    'pansy penis pimps poofs porno prick pubes pubic pussy raped raper rapes semen shiki shits skank slags ' +
    'slave sluts spank spazz sperm spics squaw sucks titty trans tramp turds turdy twats vulva welch welsh ' +
    'whore groin bosom hooky ' +
    // Names and leftovers that make for an unsatisfying reveal.
    'harry tommy teddy swiss gonna didst shalt chuck'
  ).split(' '),
);

export function normalizeWords(payload) {
  const words = Array.isArray(payload?.words) ? payload.words : [];
  return words
    .map((word) => String(word).trim().toUpperCase())
    .filter((word) => /^[A-Z]{5}$/.test(word));
}

export function buildPools(words) {
  const allowed = words.filter((word) => !NEVER_SECRET.has(word.toLowerCase()));
  const front = new Set(words.slice(0, COMMON_CUTOFF));
  return {
    // Plain plurals (CARDS, TREES) are dropped; CLASS, FOCUS and BASIS stay.
    common: allowed.filter((word) => front.has(word) && !/[^SUI]S$/.test(word)),
    full: allowed,
  };
}

export function pickRandomWord(pool, previous, random = Math.random) {
  let word;
  do {
    word = pool[Math.floor(random() * pool.length)];
  } while (word === previous && pool.length > 1);
  return word;
}

const FIRST_SHOW = Date.UTC(2026, 0, 1);
const DAY_MS = 86_400_000;

/** Number of the daily show for the player's local calendar date. */
export function showNumber(date = new Date()) {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((day - FIRST_SHOW) / DAY_MS) + 1;
}

/**
 * The daily word. Walks a fixed shuffle, so no word repeats until the pool runs
 * out. Changing the common pool or the seed changes every daily word.
 */
export function dailyWord(show, commonPool) {
  const order = [...commonPool];
  const random = mulberry32(1974);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const index = (((show - 1) % order.length) + order.length) % order.length;
  return order[index];
}

export function msUntilNextShow(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
}
