import { useEffect, useState } from 'react';
import { gameStatus } from '../lib/game';
import { currentStreak } from '../lib/stats';
import { msUntilNextShow } from '../lib/words';
import Host from './Host';
import Icon from './Icon';
import Marquee from './Marquee';

const POOL_LABELS = { common: 'Everyday', full: 'Everything' };

function Choice({ legend, name, onChange, options, value }) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div className="choice-options">
        {options.map(([option, label]) => (
          <label key={option}>
            <input
              checked={value === option}
              name={name}
              onChange={() => onChange(option)}
              type="radio"
              value={option}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Countdown() {
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick((n) => n + 1), 15_000);
    return () => clearInterval(timer);
  }, []);
  const minutes = Math.ceil(msUntilNextShow() / 60_000);
  const hours = Math.floor(minutes / 60);
  return `Next show in ${hours ? `${hours} h ` : ''}${minutes % 60} min.`;
}

function dailyCopy(daily) {
  const status = daily ? gameStatus(daily) : 'new';
  if (status === 'won' || status === 'lost') {
    const turns = daily.guesses.length;
    return {
      done: true,
      button: 'See your board',
      text: status === 'won' ? `You got it in ${turns}. ` : 'It got away this time. ',
      mood: status === 'won' ? 'happy' : 'sad',
      line: 'What a show! Stick around for some free play?',
    };
  }
  if (status === 'playing' && daily.guesses.length) {
    return {
      button: 'Back to the show',
      text: `You have used ${daily.guesses.length} of ${daily.maxGuesses} guesses.`,
      mood: 'happy',
      line: 'There you are! We held the cameras for you.',
    };
  }
  return {
    button: 'Play today’s show',
    text: 'One word a day, the same for everybody. Six guesses.',
    mood: 'happy',
    line: 'Come on down! I’m Mike, and I’m thinking of a word.',
  };
}

function MenuScreen({
  challenge,
  daily,
  dailyRecord,
  freeGame,
  onDismissChallenge,
  onHowTo,
  onPlayChallenge,
  onPlayDaily,
  onResumeFree,
  onSettingsChange,
  onStartGame,
  onStats,
  onToggleSound,
  poolSizes,
  settings,
  show,
}) {
  const copy = dailyCopy(daily);
  const streak = currentStreak(dailyRecord, show);

  return (
    <main className="menu-screen">
      <section className="menu-sign">
        <Marquee className="marquee--logo" lit>
          <h1 className="logo">
            <span>Guess</span>
            <span>Word</span>
          </h1>
        </Marquee>
        <div className="host-row">
          <Host mood={challenge ? 'happy' : copy.mood} />
          <p className="speech">
            {challenge ? 'We have a challenger! A friend sent you a word.' : copy.line}
          </p>
        </div>
      </section>

      <div className="menu-cards">
        {challenge ? (
          <section className="card card--challenge">
            <h2>A friend’s word</h2>
            <p>They picked it for you. You get {challenge.maxGuesses} guesses.</p>
            <div className="card-actions">
              <button className="primary-button" onClick={onPlayChallenge} type="button">
                Take the challenge
              </button>
              <button className="secondary-button" onClick={onDismissChallenge} type="button">
                Not now
              </button>
            </div>
          </section>
        ) : null}

        <section className="card">
          <div className="card-title">
            <h2>Today’s show</h2>
            {streak > 0 ? <span className="streak">{streak}-day streak</span> : null}
          </div>
          <p>
            Show {show}. {copy.text}
            {copy.done ? <Countdown /> : null}
          </p>
          <button
            className={challenge || copy.done ? 'secondary-button' : 'primary-button'}
            onClick={onPlayDaily}
            type="button"
          >
            {copy.button}
          </button>
        </section>

        <section className="card">
          <h2>Free play</h2>
          <Choice
            legend="Guesses"
            name="guess-count"
            onChange={(maxGuesses) => onSettingsChange({ maxGuesses })}
            options={[4, 5, 6, 7].map((n) => [n, n])}
            value={settings.maxGuesses}
          />
          <Choice
            legend="Secret words"
            name="word-pool"
            onChange={(pool) => onSettingsChange({ pool })}
            options={Object.entries(POOL_LABELS).map(([pool, label]) => [
              pool,
              <>
                {label} <small>{poolSizes[pool].toLocaleString('en-US')}</small>
              </>,
            ])}
            value={settings.pool}
          />
          <div className="card-actions">
            <button
              className={copy.done && !freeGame ? 'primary-button' : 'secondary-button'}
              onClick={onStartGame}
              type="button"
            >
              Start new game
            </button>
            {freeGame ? (
              <button className="primary-button" onClick={onResumeFree} type="button">
                Resume game
              </button>
            ) : null}
          </div>
        </section>

        <label className="switch">
          <input
            checked={settings.hard}
            onChange={(event) => onSettingsChange({ hard: event.target.checked })}
            role="switch"
            type="checkbox"
          />
          <span className="switch-track" />
          <span>
            <strong>Hard mode</strong> Every new game makes you use the letters you find.
          </span>
        </label>

        <nav className="menu-links" aria-label="More">
          <button className="link-button" onClick={onHowTo} type="button">
            <Icon name="help" /> How to play
          </button>
          <button className="link-button" onClick={onStats} type="button">
            <Icon name="stats" /> Your record
          </button>
          <button className="link-button" onClick={onToggleSound} type="button">
            <Icon name={settings.sound ? 'soundOn' : 'soundOff'} />{' '}
            {settings.sound ? 'Sound on' : 'Sound off'}
          </button>
        </nav>
      </div>
    </main>
  );
}

export default MenuScreen;
