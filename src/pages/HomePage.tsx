import { useMemo } from 'react';
import { usePreferences } from '../app/usePreferences';
import { Leaderboard } from '../components/stats/Leaderboard';
import { EmptyStats, StatsMessage } from '../components/stats/StatsMessage';
import { StatTile } from '../components/stats/StatTile';
import { TEAM } from '../config/team';
import { useSeasonData } from '../data/refresh/useSeasonData';
import type { MatchRecord } from '../data/types';
import { formatCount } from '../domain/cricket/format';
import { recentMatches, seasonRecords, teamRecord, type SeasonRecord } from '../domain/cricket/home';
import { bowlingOverview, battingOverview, leaderboard, measureOf } from '../domain/cricket/stats';
import type { MatchResult } from '../domain/cricket/result';
import type { BattingRecord } from '../data/types';

const RUNS = (r: BattingRecord) => measureOf(r.runs);

const RESULT_LABEL: Record<MatchResult, string> = {
  WIN: 'Won',
  LOSS: 'Lost',
  TIE: 'Tied',
  'NO RESULT': 'No result',
};

const RESULT_CLASS: Record<MatchResult, string> = {
  WIN: 'is-win',
  LOSS: 'is-loss',
  TIE: 'is-tie',
  'NO RESULT': '',
};

function formatMatchDate(date: string | null): { day: string; month: string } {
  if (!date) return { day: '-', month: '' };
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return { day: '-', month: '' };
  return {
    day: String(parsed.getUTCDate()),
    month: parsed.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
  };
}

function joinNames(names: string[]): string {
  if (names.length <= 2) return names.join(' and ');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

function MatchItem({ match }: { match: MatchRecord }) {
  const date = formatMatchDate(match.date);
  const result = match.result.kind === 'value' ? match.result.value : null;
  return (
    <li className="match-item">
      <div className="match-date" aria-label={match.date ?? 'Date not recorded'}>
        <b>{date.day}</b>
        <span>{date.month}</span>
      </div>
      <div className="match-body">
        <p className="match-opponent">{match.opponent ?? 'Opponent not recorded'}</p>
        <p className="match-scores">
          <span>{match.score.text || '-'}</span>
          <span aria-hidden="true">v</span>
          <span>{match.opponentScore.text || '-'}</span>
        </p>
      </div>
      <span className={`result-pill ${result ? RESULT_CLASS[result] : ''}`.trim()}>
        {result ? RESULT_LABEL[result] : '-'}
      </span>
    </li>
  );
}

function RecordTile({ record }: { record: SeasonRecord }) {
  return (
    <div className="record-tile">
      <p className="record-label">{record.label}</p>
      <p className="record-value">{record.value}</p>
      <p className="record-who">{joinNames(record.players)}</p>
      <p className="record-sub">{record.detail}</p>
    </div>
  );
}

export function HomePage() {
  const { season } = usePreferences();
  const { dataset, status, error } = useSeasonData();

  const derived = useMemo(() => {
    if (!dataset) return null;
    const batting = dataset.batting;
    const bowling = dataset.bowling;
    const record = teamRecord(dataset.matches);
    return {
      record,
      matches: dataset.matches,
      battingTotals: battingOverview(batting),
      bowlingTotals: bowlingOverview(bowling),
      recent: recentMatches(dataset.matches, 5),
      runLeaders: leaderboard(batting, RUNS, 'high'),
      wicketLeaders: leaderboard(bowling, (r) => measureOf(r.wickets), 'high'),
      records: seasonRecords(batting, bowling),
    };
  }, [dataset]);

  const heading = (
    <header className="page-hero">
      <img className="hero-logo" src={TEAM.logoSrc} alt="" width={120} height={120} />
      <h1 id="page-title" className="page-title">
        {TEAM.name}
      </h1>
      <p className="page-meta">Season {season.label}</p>
      {derived && derived.record.recorded > 0 && (
        <div className="hero-record" aria-label="Season record">
          <span className="hero-pill">
            Played <b>{derived.record.recorded}</b>
          </span>
          <span className="hero-pill">
            Won <b>{derived.record.won}</b>
          </span>
          <span className="hero-pill">
            Lost <b>{derived.record.lost}</b>
          </span>
          {derived.record.tied > 0 && (
            <span className="hero-pill">
              Tied <b>{derived.record.tied}</b>
            </span>
          )}
          {derived.record.noResult > 0 && (
            <span className="hero-pill">
              No result <b>{derived.record.noResult}</b>
            </span>
          )}
        </div>
      )}
    </header>
  );

  if (!dataset || !derived) {
    return (
      <section aria-labelledby="page-title" className="stats-page">
        {heading}
        {status === 'error' ? (
          <StatsMessage kind="error" message={error ?? undefined} />
        ) : (
          <StatsMessage kind="loading" />
        )}
      </section>
    );
  }

  return (
    <section aria-labelledby="page-title" className="stats-page">
      {heading}

      <h2 className="section-title">Season overview</h2>
      <div className="stat-grid">
        <StatTile label="Matches" value={formatCount(derived.record.recorded || null)} hint="With a recorded result" />
        <StatTile label="Won" value={formatCount(derived.record.won)} />
        <StatTile label="Lost" value={formatCount(derived.record.lost)} />
        <StatTile label="Total runs" value={formatCount(derived.battingTotals.totalRuns)} hint="Sum of player runs" />
        <StatTile label="Total wickets" value={formatCount(derived.bowlingTotals.totalWickets)} hint="Sum of player wickets" />
      </div>

      <h2 className="section-title">Top performers</h2>
      <div className="leaderboard-grid">
        <Leaderboard title="Top run scorers" entries={derived.runLeaders} />
        <Leaderboard title="Top wicket takers" entries={derived.wicketLeaders} />
      </div>

      <h2 className="section-title">Recent matches</h2>
      {derived.recent.length === 0 ? (
        <EmptyStats message="No matches recorded for this season yet." />
      ) : (
        <div className="home-card">
          <ol className="match-list">
            {derived.recent.map((match) => (
              <MatchItem key={match.row} match={match} />
            ))}
          </ol>
        </div>
      )}

      <h2 className="section-title">Season records</h2>
      {derived.records.length === 0 ? (
        <EmptyStats message="Season records appear once players have recorded figures." />
      ) : (
        <div className="record-grid">
          {derived.records.map((record) => (
            <RecordTile key={record.label} record={record} />
          ))}
        </div>
      )}
    </section>
  );
}

