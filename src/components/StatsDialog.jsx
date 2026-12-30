import { currentStreak } from '../lib/stats';
import Dialog from './Dialog';

export function WinChart({ highlight, record }) {
  const most = Math.max(1, ...Object.values(record.wins));
  return (
    <ol className="win-chart">
      {[1, 2, 3, 4, 5, 6, 7].map((turns) => {
        const wins = record.wins[turns] ?? 0;
        return (
          <li className={turns === highlight ? 'win-chart--now' : ''} key={turns}>
            <span className="visually-hidden">Won in </span>
            {turns}
            <span className="bar" style={{ width: `calc((100% - 3rem) * ${wins / most} + 4px)` }} />
            <span>{wins}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Record({ record, streak, title, unit }) {
  const figures = [
    [record.played, 'played'],
    [record.played ? `${Math.round((record.won / record.played) * 100)}%` : '0%', 'won'],
    [streak, `${unit} streak`],
    [record.best, 'best streak'],
  ];
  return (
    <section>
      <h3>{title}</h3>
      <dl className="figures">
        {figures.map(([value, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <WinChart record={record} />
    </section>
  );
}

function StatsDialog({ onClose, show, stats }) {
  return (
    <Dialog className="dialog--wide" onClose={onClose} title="Your record">
      <p>Wins by number of guesses. Saved in this browser only.</p>
      <div className="result-details">
        <Record
          record={stats.daily}
          streak={currentStreak(stats.daily, show)}
          title="Daily shows"
          unit="day"
        />
        <Record record={stats.free} streak={stats.free.streak} title="Free play" unit="win" />
      </div>
    </Dialog>
  );
}

export default StatsDialog;
