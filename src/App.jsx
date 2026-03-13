import { useEffect, useRef, useState } from 'react';
import GameScreen from './components/GameScreen';
import MenuScreen from './components/MenuScreen';
import wordListPayload from '../shared/words.json';
import { evaluateGuess, scoreKeyboard } from './lib/game';

const VIEW_MENU = 'menu';
const VIEW_GAME = 'game';
const WORDS = (Array.isArray(wordListPayload.words) ? wordListPayload.words : [])
  .map((word) => String(word).trim().toUpperCase())
  .filter((word) => /^[A-Z]{5}$/.test(word));
const WORD_SET = new Set(WORDS);

function pickRandomWord() {
  return WORDS[Math.floor(Math.random() * WORDS.length)];
}

function App() {
  const [view, setView] = useState(VIEW_MENU);
  const [maxGuesses, setMaxGuesses] = useState(5);
  const [secretWord, setSecretWord] = useState('');
  const [guesses, setGuesses] = useState([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [gameState, setGameState] = useState('idle');
  const [invalidMessage, setInvalidMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const activeViewRef = useRef(view);

  useEffect(() => {
    activeViewRef.current = view;
  }, [view]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (activeViewRef.current !== VIEW_GAME || gameState !== 'playing') {
        return;
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        submitGuess();
        return;
      }

      if (event.key === 'Backspace') {
        event.preventDefault();
        handleBackspace();
        return;
      }

      const letter = event.key.toUpperCase();
      if (/^[A-Z]$/.test(letter)) {
        handleLetter(letter);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentGuess, gameState, guesses, maxGuesses, secretWord, view]);

  async function startGame() {
    setLoading(true);
    setInvalidMessage('');
    setResultOpen(false);

    try {
      const nextWord = pickRandomWord();

      setSecretWord(nextWord);
      setGuesses([]);
      setCurrentGuess('');
      setGameState('playing');
      setView(VIEW_GAME);
    } catch (error) {
      setInvalidMessage(error.message || 'Unable to start a new game.');
      setView(VIEW_MENU);
      setGameState('idle');
    } finally {
      setLoading(false);
    }
  }

  function resetToMenu() {
    setResultOpen(false);
    setCurrentGuess('');
    setGuesses([]);
    setSecretWord('');
    setGameState('idle');
    setInvalidMessage('');
    setView(VIEW_MENU);
  }

  function handleLetter(letter) {
    if (gameState !== 'playing' || currentGuess.length >= 5) {
      return;
    }

    setInvalidMessage('');
    setCurrentGuess((existing) => `${existing}${letter}`);
  }

  function handleBackspace() {
    if (gameState !== 'playing') {
      return;
    }

    setInvalidMessage('');
    setCurrentGuess((existing) => existing.slice(0, -1));
  }

  function submitGuess() {
    if (gameState !== 'playing') {
      return;
    }

    if (currentGuess.length !== 5) {
      setInvalidMessage('Each guess has to be exactly five letters.');
      return;
    }

    if (!WORD_SET.has(currentGuess)) {
      setInvalidMessage('That word is not in the current puzzle dictionary.');
      return;
    }

    const evaluation = evaluateGuess(currentGuess, secretWord);
    const nextGuesses = [...guesses, { word: currentGuess, evaluation }];
    const solved = currentGuess === secretWord;
    const exhausted = nextGuesses.length >= maxGuesses;

    setGuesses(nextGuesses);
    setCurrentGuess('');
    setInvalidMessage('');

    if (solved) {
      setGameState('won');
      setResultOpen(true);
      return;
    }

    if (exhausted) {
      setGameState('lost');
      setResultOpen(true);
    }
  }

  const rows = Array.from({ length: maxGuesses });
  const keyStates = scoreKeyboard(guesses);

  return (
    <main className="app-shell">
      <div className="background-orb background-orb--left" />
      <div className="background-orb background-orb--right" />

      {view === VIEW_MENU ? (
        <MenuScreen
          errorMessage={invalidMessage}
          loading={loading}
          maxGuesses={maxGuesses}
          onMaxGuessesChange={setMaxGuesses}
          onStartGame={startGame}
        />
      ) : (
        <GameScreen
          currentGuess={currentGuess}
          gameState={gameState}
          guesses={guesses}
          invalidMessage={invalidMessage}
          keyStates={keyStates}
          maxGuesses={maxGuesses}
          onBackToMenu={resetToMenu}
          onBackspace={handleBackspace}
          onLetter={handleLetter}
          onPlayAgain={startGame}
          onSubmit={submitGuess}
          resultOpen={resultOpen}
          rows={rows}
          secretWord={secretWord}
        />
      )}
    </main>
  );
}

export default App;
