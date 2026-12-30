import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as game from '../src/lib/game.js';
import { decodeChallenge, encodeChallenge, readChallenge, shareText } from '../src/lib/share.js';
import { currentStreak, EMPTY_STATS, recordGame } from '../src/lib/stats.js';
import { buildPools, dailyWord, normalizeWords, showNumber } from '../src/lib/words.js';

const WORDS = normalizeWords(
  JSON.parse(readFileSync(new URL('../shared/words.json', import.meta.url), 'utf8')),
);
const POOLS = buildPools(WORDS);
const short = (guess, secret) =>
  game.evaluateGuess(guess, secret).map((state) => state[0]).join('');

test('scores repeated letters no more often than the secret has them', () => {
  assert.equal(short('SPEED', 'ABIDE'), 'aapap');
  assert.equal(short('ALLOY', 'LOYAL'), 'ppppp');
  assert.equal(short('EERIE', 'THERE'), 'papac');
});

test('the keyboard keeps the best state of each letter', () => {
  const keys = game.scoreKeyboard(game.toEntries(['EERIE'], 'THERE'));
  assert.equal(keys.E, 'correct');
  assert.equal(keys.I, 'absent');
});

test('hard mode holds on to found letters', () => {
  const entries = game.toEntries(['CRANE'], 'TRACE');
  assert.match(game.hardModeProblem('STACE', entries), /second letter has to be R/);
  assert.match(game.hardModeProblem('GRADE', entries), /use C/);
  assert.equal(game.hardModeProblem('TRACE', entries), null);
  assert.match(game.hardModeProblem('ABIDE', game.toEntries(['SPEED'], 'EERIE')), /use E twice/);
});

test('the secret always survives its own clues', () => {
  const entries = game.toEntries(['CRANE', 'MOIST'], 'PLUMB');
  const hint = game.findHint(entries, 'PLUMB');
  assert.deepEqual(hint, { index: 0, letter: 'P' });
  assert.ok(game.remainingWords(POOLS.common, entries, hint).includes('PLUMB'));
});

test('the lifeline skips letters already placed', () => {
  assert.equal(game.findHint(game.toEntries(['TRACK'], 'TRACE'), 'TRACE').index, 4);
  assert.equal(game.findHint(game.toEntries(['TRACE'], 'TRACE'), 'TRACE'), null);
});

test('pools leave out slurs and plain plurals, and every secret is guessable', () => {
  const words = new Set(WORDS);
  assert.ok(POOLS.common.length > 1700);
  assert.ok([...POOLS.common, ...POOLS.full].every((word) => words.has(word)));
  assert.ok(!POOLS.full.includes('BITCH'));
  assert.ok(!POOLS.common.includes('WORDS'));
  assert.ok(POOLS.common.includes('CLASS'));
});

test('daily shows follow the local date and do not repeat', () => {
  assert.equal(showNumber(new Date(2026, 0, 1, 0, 5)), 1);
  assert.equal(showNumber(new Date(2026, 11, 31, 23, 59)), 365);
  const year = Array.from({ length: 365 }, (_, i) => dailyWord(i + 1, POOLS.common));
  assert.equal(new Set(year).size, 365);
});

test('challenge links round-trip for the whole dictionary', () => {
  for (const word of WORDS) {
    assert.deepEqual(decodeChallenge(encodeChallenge(word, 6)), { word, maxGuesses: 6 });
  }
  assert.equal(readChallenge('#play=nonsense!'), null);
  assert.equal(readChallenge('#play=zzzzz6'), null);
  assert.equal(readChallenge(''), null);
});

test('shared results never contain the word', () => {
  const played = { kind: 'free', secret: 'TRACE', guesses: ['CRANE', 'TRACE'], maxGuesses: 5 };
  const text = shareText(played, 'https://example.com/');
  assert.match(text, /^GuessWord: 2\/5\n🟨🟩🟩⬛🟩\n🟩🟩🟩🟩🟩\nTry my word: /);
  assert.ok(!text.toUpperCase().includes('TRACE'));
});

test('daily streaks need consecutive shows', () => {
  const won = (show) => ({
    kind: 'daily', show, secret: 'TRACE', guesses: ['TRACE'], maxGuesses: 6,
  });
  let stats = recordGame(recordGame(EMPTY_STATS, won(1)), won(2));
  assert.equal(stats.daily.streak, 2);
  assert.equal(currentStreak(stats.daily, 3), 2);
  assert.equal(currentStreak(stats.daily, 4), 0);
  stats = recordGame(stats, won(5));
  assert.equal(stats.daily.streak, 1);
  assert.equal(stats.daily.best, 2);
  assert.deepEqual(stats.daily.wins, { 1: 3 });
  assert.equal(stats.free.played, 0);
});
