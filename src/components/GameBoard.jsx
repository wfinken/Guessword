const STATE_LABELS = {
  correct: 'right spot',
  present: 'wrong spot',
  absent: 'not in the word',
};

function GameBoard({ currentGuess, entries, errorCount, hint, maxGuesses, party, revealing }) {
  const activeRow = entries.length;

  return (
    <div className="board" role="table" aria-label="Guess grid" style={{ '--rows': maxGuesses }}>
      {Array.from({ length: maxGuesses }, (_, rowIndex) => {
        const entry = entries[rowIndex];
        const isActive = rowIndex === activeRow;
        const isLast = rowIndex === entries.length - 1;
        const rowClass = [
          'board-row',
          isActive && errorCount > 0 && 'board-row--shake',
          isLast && revealing && 'board-row--reveal',
          isLast && party && 'board-row--party',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          // A new key restarts the shake each time a guess is refused.
          <div className={rowClass} key={isActive ? `active-${errorCount}` : rowIndex} role="row">
            {Array.from({ length: 5 }, (_, tileIndex) => {
              const typed = isActive ? currentGuess[tileIndex] : undefined;
              const letter = entry?.word[tileIndex] ?? typed ?? '';
              const ghost = isActive && !letter && hint?.index === tileIndex ? hint.letter : '';
              const state = entry?.evaluation[tileIndex];
              const label = state
                ? `${letter}, ${STATE_LABELS[state]}`
                : letter || (ghost ? `Lifeline: ${ghost}` : 'Empty');

              return (
                <div
                  aria-label={label}
                  className={`tile tile--${state ?? 'empty'}${typed ? ' tile--typed' : ''}${ghost ? ' tile--ghost' : ''}`}
                  key={tileIndex}
                  role="cell"
                  style={{ '--i': tileIndex }}
                >
                  {letter || ghost}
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
