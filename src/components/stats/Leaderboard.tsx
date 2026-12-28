import type { LeaderboardEntry } from '../../domain/cricket/stats';

interface LeaderboardProps {
  title: string;
  entries: LeaderboardEntry[];
  /** Optional footnote, e.g. how many players were eligible. */
  note?: string;
}

export function Leaderboard({ title, entries, note }: LeaderboardProps) {
  const headingId = `lb-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <section className="leaderboard" aria-labelledby={headingId}>
      <h3 id={headingId} className="leaderboard-title">
        {title}
      </h3>
      {entries.length === 0 ? (
        <p className="leaderboard-empty">No players have a valid value for this measure yet.</p>
      ) : (
        <ol className="leaderboard-list">
          {entries.map((entry, index) => (
            <li key={entry.player} className="leaderboard-item">
              <span className="leaderboard-rank" aria-hidden="true">
                {index + 1}
              </span>
              <span className="leaderboard-name">{entry.player}</span>
              <span className="leaderboard-value">
                <span className="visually-hidden">: </span>
                {entry.text}
              </span>
            </li>
          ))}
        </ol>
      )}
      {note && <p className="leaderboard-note">{note}</p>}
    </section>
  );
}
