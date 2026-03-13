import GameBoard from './GameBoard';
import Keyboard from './Keyboard';
import ResultDialog from './ResultDialog';
import StatusBanner from './StatusBanner';

function GameScreen({
  currentGuess,
  guesses,
  invalidMessage,
  keyStates,
  maxGuesses,
  onBackToMenu,
  onBackspace,
  onLetter,
  onPlayAgain,
  onSubmit,
  resultOpen,
  rows,
  secretWord,
  gameState,
}) {
  const inputDisabled = gameState !== 'playing';

  return (
    <section className="panel game-panel">
      <div className="game-header">
        <h1>GuessWord</h1>
        <button className="secondary-button" onClick={onBackToMenu} type="button">
          Menu
        </button>
      </div>

      <StatusBanner invalidMessage={invalidMessage} />

      <div className="game-layout">
        <GameBoard
          currentGuess={currentGuess}
          guesses={guesses}
          maxGuesses={maxGuesses}
          rows={rows}
        />
        <Keyboard
          disabled={inputDisabled}
          keyStates={keyStates}
          onBackspace={onBackspace}
          onLetter={onLetter}
          onSubmit={onSubmit}
        />
      </div>

      <ResultDialog
        gameState={gameState}
        onBackToMenu={onBackToMenu}
        onPlayAgain={onPlayAgain}
        open={resultOpen}
        secretWord={secretWord}
      />
    </section>
  );
}

export default GameScreen;
