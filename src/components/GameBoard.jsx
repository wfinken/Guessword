function GameBoard({ rows, currentGuess, guesses, maxGuesses }) {
  return (
    <div className="board" role="grid" aria-label="Guess grid">
      {rows.map((_, rowIndex) => {
        const guessEntry = guesses[rowIndex];
        const activeLetters =
          !guessEntry && rowIndex === guesses.length ? currentGuess.split('') : [];

        return (
          <div className="board-row" role="row" key={`row-${rowIndex}`}>
            {Array.from({ length: 5 }, (_, tileIndex) => {
              const letter =
                guessEntry?.word[tileIndex] ?? activeLetters[tileIndex] ?? '';
              const evaluation = guessEntry?.evaluation[tileIndex] ?? 'empty';

              return (
                <div
                  aria-label={`Row ${rowIndex + 1} column ${tileIndex + 1}`}
                  className={`tile tile--${evaluation}`}
                  key={`${rowIndex}-${tileIndex}`}
                  role="gridcell"
                >
                  {letter}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export default GameBoard;
