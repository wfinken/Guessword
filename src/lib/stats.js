import { gameStatus } from './game.js';

export const EMPTY_RECORD = { played: 0, won: 0, streak: 0, best: 0, lastShow: null, wins: {} };
export const EMPTY_STATS = { daily: EMPTY_RECORD, free: EMPTY_RECORD };

/** Returns new stats that include a finished game. */
export function recordGame(stats, game) {
  const bucket = game.kind === 'daily' ? 'daily' : 'free';
  const record = { ...EMPTY_RECORD, ...stats[bucket] };
  const won = gameStatus(game) === 'won';
  const unbroken = bucket === 'free' || record.lastShow === game.show - 1;
  const streak = won ? (unbroken ? record.streak : 0) + 1 : 0;
  const turns = game.guesses.length;

  return {
    ...stats,
    [bucket]: {
      played: record.played + 1,
      won: record.won + (won ? 1 : 0),
      streak,
      best: Math.max(record.best, streak),
      lastShow: bucket === 'daily' ? game.show : null,
      wins: won ? { ...record.wins, [turns]: (record.wins[turns] ?? 0) + 1 } : record.wins,
    },
  };
}

/** A daily streak ends once a whole show has been missed. */
export function currentStreak(record, show) {
  if (record.lastShow === null || record.lastShow >= show - 1) {
    return record.streak;
  }
  return 0;
}
