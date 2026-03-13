function ResultDialog({ open, gameState, secretWord, onPlayAgain, onBackToMenu }) {
  if (!open) {
    return null;
  }

  const didWin = gameState === 'won';
  const title = gameState === 'won' ? 'You cracked it' : 'Round over';

  return (
    <div className="dialog-backdrop" role="presentation">
      <div
        aria-labelledby="result-dialog-title"
        aria-modal="true"
        className="dialog"
        role="dialog"
      >
        <p className="eyebrow">Game Result</p>
        <h2 id="result-dialog-title">{title}</h2>
        {didWin ? (
          <p className="panel-copy">The word was {secretWord}. Run it back with a fresh board.</p>
        ) : (
          <div className="dialog-loss-copy">
            <p className="panel-copy">Out of turns.</p>
            <p className="dialog-secret-word">{secretWord}</p>
          </div>
        )}
        <div className="dialog-actions">
          <button className="primary-button" onClick={onPlayAgain} type="button">
            Play Again
          </button>
          <button className="secondary-button" onClick={onBackToMenu} type="button">
            Menu
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResultDialog;
