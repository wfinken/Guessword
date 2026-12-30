import GameBoard from './GameBoard';
import Host from './Host';
import Icon from './Icon';
import Keyboard from './Keyboard';
import Marquee from './Marquee';

const TITLES = { free: 'Free play', challenge: 'A friend’s word' };

function GameScreen({
  currentGuess,
  entries,
  errorCount,
  game,
  gameState,
  host,
  keyStates,
  onBackToMenu,
  onBackspace,
  onHowTo,
  onLetter,
  onLifeline,
  onPlayAgain,
  onShowResult,
  onSubmit,
  onToggleSound,
  party,
  sound,
}) {
  const finished = gameState === 'won' || gameState === 'lost';

  return (
    <main className="game-screen" style={{ '--rows': game.maxGuesses }}>
      <header className="game-header">
        <button className="secondary-button" onClick={onBackToMenu} type="button">
          Menu
        </button>
        <h1>
          {game.kind === 'daily' ? `Show ${game.show}` : TITLES[game.kind]}
          {game.hard ? <small>Hard mode</small> : null}
        </h1>
        <div className="header-tools">
          <button
            aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
            className="icon-button"
            onClick={onToggleSound}
            type="button"
          >
            <Icon name={sound ? 'soundOn' : 'soundOff'} />
          </button>
          <button aria-label="How to play" className="icon-button" onClick={onHowTo} type="button">
            <Icon name="help" />
          </button>
        </div>
      </header>

      <div className="host-row">
        <Host mood={host.mood} />
        <p className="speech" role="status">
          {host.spoken ? <span className="visually-hidden">{host.spoken} </span> : null}
          <span>{host.line}</span>
        </p>
      </div>

      <div className="stage">
        <Marquee lit={party}>
          <GameBoard
            currentGuess={currentGuess}
            entries={entries}
            errorCount={errorCount}
            hint={finished ? null : game.hint}
            maxGuesses={game.maxGuesses}
            party={party}
            revealing={gameState === 'revealing'}
          />
        </Marquee>
      </div>

      {finished ? (
        <div className="after-show">
          <button className="primary-button" onClick={onShowResult} type="button">
            See your result
          </button>
          <button className="secondary-button" onClick={onPlayAgain} type="button">
            {game.kind === 'daily' ? 'Free play' : 'Play again'}
          </button>
        </div>
      ) : (
        <div className="controls">
          <button
            className="lifeline"
            disabled={Boolean(game.hint) || gameState !== 'playing'}
            onClick={onLifeline}
            type="button"
          >
            {game.hint ? 'Lifeline used' : 'Lifeline: show me a letter'}
          </button>
          <Keyboard
            keyStates={keyStates}
            onBackspace={onBackspace}
            onLetter={onLetter}
            onSubmit={onSubmit}
            ready={currentGuess.length === 5}
          />
        </div>
      )}
    </main>
  );
}

export default GameScreen;
