import { useState } from 'react';
import { remainingWords } from '../lib/game';
import Dialog from './Dialog';
import { WinChart } from './StatsDialog';

const SHARE_NOTES = {
  shared: 'Sent!',
  copied: 'Copied. Paste it anywhere.',
  failed: 'Your browser blocked copying. Select the text below instead.',
};

/** How many words each guess left standing. */
function Replay({ entries, game, pool }) {
  const counts = entries.map((_, index) =>
    index === entries.length - 1 && game.guesses.at(-1) === game.secret
      ? 1
      : remainingWords(pool, entries.slice(0, index + 1), null).length,
  );

  return (
    <section>
      <h3>The replay</h3>
      <p>Started with {pool.length.toLocaleString('en-US')} possible words.</p>
      <ol className="replay">
        {entries.map((entry, index) => (
          <li key={entry.word}>
            <span className="replay-word" aria-label={entry.word}>
              {entry.evaluation.map((state, i) => (
                <b className={`tile--${state}`} key={i}>
                  {entry.word[i]}
                </b>
              ))}
            </span>
            <span>
              {entry.word === game.secret
                ? 'Got it!'
                : `${counts[index].toLocaleString('en-US')} left`}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ResultDialog({
  entries,
  game,
  gameState,
  onBackToMenu,
  onClose,
  onPlayAgain,
  onShare,
  pool,
  shareText,
  stats,
}) {
  const [shareState, setShareState] = useState(null);
  const didWin = gameState === 'won';
  const record = game.kind === 'daily' ? stats.daily : stats.free;

  return (
    <Dialog
      className="dialog--result"
      onClose={onClose}
      title={didWin ? 'You cracked it!' : 'Out of guesses'}
    >
      <p className="secret-word">
        <span className="visually-hidden">The word was </span>
        {game.secret}
      </p>
      <p className="dictionary-link">
        <a
          href={`https://en.wiktionary.org/wiki/${game.secret.toLowerCase()}`}
          rel="noreferrer"
          target="_blank"
        >
          Look it up
        </a>
      </p>

      <div className="dialog-actions">
        <button
          className="primary-button"
          onClick={async () => setShareState(await onShare())}
          type="button"
        >
          {game.kind === 'daily' ? 'Share result' : 'Challenge a friend'}
        </button>
        <button className="secondary-button" onClick={onPlayAgain} type="button">
          {game.kind === 'daily' ? 'Free play' : 'Play again'}
        </button>
        <button className="secondary-button" onClick={onBackToMenu} type="button">
          Menu
        </button>
      </div>
      <p className="share-note" role="status">
        {SHARE_NOTES[shareState]}
      </p>
      {shareState === 'failed' ? (
        <textarea aria-label="Your result" readOnly rows={6} value={shareText} />
      ) : null}

      <div className="result-details">
        <Replay entries={entries} game={game} pool={pool} />
        <section>
          <h3>{game.kind === 'daily' ? 'Your daily wins' : 'Your free play wins'}</h3>
          <WinChart highlight={didWin ? entries.length : null} record={record} />
        </section>
      </div>
    </Dialog>
  );
}

export default ResultDialog;
