import { useEffect, useMemo, useRef, useState } from 'react';
import wordListPayload from '../shared/words.json';
import Backdrop from './components/Backdrop';
import Confetti from './components/Confetti';
import GameScreen from './components/GameScreen';
import HowToDialog from './components/HowToDialog';
import MenuScreen from './components/MenuScreen';
import ResultDialog from './components/ResultDialog';
import StatsDialog from './components/StatsDialog';
import {
  findHint,
  gameStatus,
  hardModeProblem,
  remainingWords,
  scoreKeyboard,
  toEntries,
} from './lib/game';
import { describeGuess, endingLine, guessLine, openingLine } from './lib/host';
import { readChallenge, shareResult, shareText } from './lib/share';
import { setSoundEnabled, sounds } from './lib/sound';
import { EMPTY_STATS, recordGame } from './lib/stats';
import { isSavedGame, useSavedState } from './lib/storage';
import { buildPools, dailyWord, normalizeWords, pickRandomWord, showNumber } from './lib/words';

const WORDS = normalizeWords(wordListPayload);
const WORD_SET = new Set(WORDS);
const POOLS = buildPools(WORDS);

const DAILY_GUESSES = 6;
const FLIP_STEP_MS = 190;
const FLIP_MS = 420;
const REVEAL_MS = FLIP_STEP_MS * 4 + FLIP_MS;
const DEFAULT_SETTINGS = { maxGuesses: 5, pool: 'common', hard: false, sound: true };

function restoreSettings(saved) {
  const settings = { ...DEFAULT_SETTINGS, ...saved };
  return {
    maxGuesses: [4, 5, 6, 7].includes(settings.maxGuesses) ? settings.maxGuesses : 5,
    pool: settings.pool === 'full' ? 'full' : 'common',
    hard: settings.hard === true,
    sound: settings.sound !== false,
  };
}

function readChallengeLink() {
  const challenge = readChallenge(window.location.hash);
  return challenge && WORD_SET.has(challenge.word) ? challenge : null;
}

function poolFor(game) {
  return POOLS[game.pool] ?? POOLS.common;
}

function App() {
  const [settings, setSettings] = useSavedState('settings', restoreSettings);
  const [stats, setStats] = useSavedState('stats', (saved) => ({ ...EMPTY_STATS, ...saved }));
  // The daily show and the latest free-play game are kept side by side.
  const [games, setGames] = useSavedState('games', (saved) => ({
    daily: isSavedGame(saved?.daily) ? saved.daily : null,
    free: isSavedGame(saved?.free) ? saved.free : null,
  }));
  const [slot, setSlot] = useState(null);
  const [currentGuess, setCurrentGuess] = useState('');
  const [revealing, setRevealing] = useState(false);
  const [host, setHost] = useState({ line: '', mood: 'idle' });
  const [errorCount, setErrorCount] = useState(0);
  const [dialog, setDialog] = useState(null);
  const [party, setParty] = useState(false);
  const [challenge, setChallenge] = useState(readChallengeLink);
  const [show, setShow] = useState(() => showNumber());
  const timers = useRef([]);

  const game = slot ? games[slot] : null;
  const status = game ? gameStatus(game) : 'idle';
  const entries = useMemo(() => (game ? toEntries(game.guesses, game.secret) : []), [game]);
  const shownEntries = revealing ? entries.slice(0, -1) : entries;
  const canPlay = status === 'playing';

  useEffect(() => setSoundEnabled(settings.sound), [settings.sound]);

  useEffect(() => {
    const onHashChange = () => {
      const next = readChallengeLink();
      if (next) {
        backToMenu();
        setChallenge(next);
      }
    };
    const refreshShow = () => setShow(showNumber());
    const clock = setInterval(refreshShow, 30_000);
    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('visibilitychange', refreshShow);
    return () => {
      clearInterval(clock);
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('visibilitychange', refreshShow);
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (!canPlay || dialog || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      // Enter on Menu, Sound and so on should press that button, not guess.
      const onOtherButton = event.target.closest?.('button, a') && !event.target.closest('.keyboard');

      if (event.key === 'Enter' && !onOtherButton) {
        event.preventDefault();
        if (!event.repeat) {
          submitGuess();
        }
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        handleBackspace();
      } else if (/^[a-z]$/i.test(event.key) && !event.repeat) {
        handleLetter(event.key.toUpperCase());
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  function later(callback, delay) {
    timers.current.push(setTimeout(callback, delay));
  }

  function clearStage() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setCurrentGuess('');
    setRevealing(false);
    setParty(false);
    setDialog(null);
  }

  function openGame(nextSlot, nextGame) {
    clearStage();
    setGames((all) => ({ ...all, [nextSlot]: nextGame }));
    setSlot(nextSlot);
    const nextStatus = gameStatus(nextGame);
    if (nextStatus !== 'playing') {
      setHost({
        line: endingLine(nextStatus === 'won', nextGame.guesses.length, nextGame.secret),
        mood: nextStatus === 'won' ? 'happy' : 'sad',
      });
    } else if (nextGame.guesses.length) {
      setHost({ line: 'And we are back! Where were we?', mood: 'happy' });
    } else {
      setHost({ line: openingLine(nextGame, poolFor(nextGame).length), mood: 'happy' });
    }
    window.scrollTo(0, 0);
  }

  function newGame(kind, details) {
    return { kind, guesses: [], hint: null, hard: settings.hard, pool: 'common', ...details };
  }

  function playDaily() {
    const today = showNumber();
    setShow(today);
    openGame(
      'daily',
      games.daily?.show === today
        ? games.daily
        : newGame('daily', {
            show: today,
            secret: dailyWord(today, POOLS.common),
            maxGuesses: DAILY_GUESSES,
          }),
    );
  }

  function playFree() {
    openGame(
      'free',
      newGame('free', {
        secret: pickRandomWord(POOLS[settings.pool], games.free?.secret),
        maxGuesses: settings.maxGuesses,
        pool: settings.pool,
      }),
    );
  }

  function playChallenge() {
    const { word, maxGuesses } = challenge;
    dismissChallenge();
    openGame(
      'free',
      newGame('challenge', {
        secret: word,
        maxGuesses,
        pool: POOLS.common.includes(word) ? 'common' : 'full',
      }),
    );
  }

  function dismissChallenge() {
    setChallenge(null);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  function backToMenu() {
    clearStage();
    setSlot(null);
    setShow(showNumber());
  }

  function complain(line) {
    sounds.buzz();
    setHost({ line, mood: 'sad' });
    setErrorCount((count) => count + 1);
  }

  function handleLetter(letter) {
    if (!canPlay || currentGuess.length >= 5) {
      return;
    }
    sounds.key();
    setCurrentGuess((existing) => (existing.length < 5 ? existing + letter : existing));
  }

  function handleBackspace() {
    if (!canPlay || !currentGuess) {
      return;
    }
    sounds.erase();
    setCurrentGuess((existing) => existing.slice(0, -1));
  }

  function spendLifeline() {
    const hint = canPlay && !revealing && !game.hint && findHint(entries, game.secret);
    if (!hint) {
      return;
    }
    sounds.lifeline();
    setGames((all) => ({ ...all, [slot]: { ...game, hint } }));
    setHost({ line: `Lifeline! Letter ${hint.index + 1} is ${hint.letter}.`, mood: 'happy' });
  }

  function submitGuess() {
    if (!canPlay || revealing) {
      return;
    }
    if (currentGuess.length !== 5) {
      complain('Each guess has to be exactly five letters.');
      return;
    }
    if (!WORD_SET.has(currentGuess)) {
      complain(`${currentGuess} is not in my dictionary.`);
      return;
    }
    if (game.guesses.includes(currentGuess)) {
      complain(`You already tried ${currentGuess}.`);
      return;
    }
    const problem = game.hard && hardModeProblem(currentGuess, entries);
    if (problem) {
      complain(problem);
      return;
    }

    const finishedGame = { ...game, guesses: [...game.guesses, currentGuess] };
    const nextEntries = toEntries(finishedGame.guesses, game.secret);
    const { evaluation } = nextEntries.at(-1);
    const nextStatus = gameStatus(finishedGame);

    // Saved right away, so a reload in mid-reveal cannot lose or replay a guess.
    setGames((all) => ({ ...all, [slot]: finishedGame }));
    setCurrentGuess('');
    setRevealing(true);
    setHost({ line: 'Let’s see it on the board…', mood: 'idle' });
    sounds.reveal(evaluation, FLIP_STEP_MS / 1000, FLIP_MS / 2000);
    if (nextStatus !== 'playing') {
      setStats((all) => recordGame(all, finishedGame));
    }

    const spoken = describeGuess(currentGuess, evaluation);
    later(() => {
      setRevealing(false);
      if (nextStatus === 'playing') {
        const pool = poolFor(game);
        setHost({
          spoken,
          line: guessLine({
            evaluation,
            before: remainingWords(pool, entries, game.hint).length,
            after: remainingWords(pool, nextEntries, game.hint).length,
            turnsLeft: game.maxGuesses - nextEntries.length,
          }),
          mood: evaluation.some((state) => state !== 'absent') ? 'happy' : 'sad',
        });
        return;
      }
      const won = nextStatus === 'won';
      sounds[won ? 'win' : 'lose']();
      setParty(won);
      setHost({
        spoken,
        line: endingLine(won, nextEntries.length, game.secret),
        mood: won ? 'happy' : 'sad',
      });
      later(() => setDialog((open) => open ?? 'result'), won ? 1900 : 1500);
    }, REVEAL_MS);
  }

  const closeDialog = () => setDialog(null);
  const shareUrl = window.location.origin + window.location.pathname;
  const toggleSound = () => {
    setSoundEnabled(!settings.sound);
    sounds.key();
    setSettings((all) => ({ ...all, sound: !all.sound }));
  };

  return (
    <div className="app-shell">
      <Backdrop />
      {party ? <Confetti /> : null}

      {game ? (
        <GameScreen
          currentGuess={currentGuess}
          entries={entries}
          errorCount={errorCount}
          game={game}
          gameState={revealing ? 'revealing' : status}
          host={host}
          keyStates={scoreKeyboard(shownEntries)}
          onBackToMenu={backToMenu}
          onBackspace={handleBackspace}
          onHowTo={() => setDialog('howto')}
          onLetter={handleLetter}
          onLifeline={spendLifeline}
          onPlayAgain={playFree}
          onShowResult={() => setDialog('result')}
          onSubmit={submitGuess}
          onToggleSound={toggleSound}
          party={party}
          sound={settings.sound}
        />
      ) : (
        <MenuScreen
          challenge={challenge}
          daily={games.daily?.show === show ? games.daily : null}
          dailyRecord={stats.daily}
          freeGame={games.free && gameStatus(games.free) === 'playing' ? games.free : null}
          onDismissChallenge={dismissChallenge}
          onHowTo={() => setDialog('howto')}
          onPlayChallenge={playChallenge}
          onPlayDaily={playDaily}
          onResumeFree={() => openGame('free', games.free)}
          onSettingsChange={(change) => setSettings((all) => ({ ...all, ...change }))}
          onStartGame={playFree}
          onStats={() => setDialog('stats')}
          onToggleSound={toggleSound}
          poolSizes={{ common: POOLS.common.length, full: POOLS.full.length }}
          settings={settings}
          show={show}
        />
      )}

      {dialog === 'result' && game ? (
        <ResultDialog
          entries={entries}
          game={game}
          gameState={status}
          onBackToMenu={backToMenu}
          onClose={closeDialog}
          onPlayAgain={playFree}
          onShare={() => shareResult(shareText(game, shareUrl))}
          pool={poolFor(game)}
          shareText={shareText(game, shareUrl)}
          stats={stats}
        />
      ) : null}
      {dialog === 'howto' ? <HowToDialog onClose={closeDialog} /> : null}
      {dialog === 'stats' ? <StatsDialog onClose={closeDialog} show={show} stats={stats} /> : null}
    </div>
  );
}

export default App;
