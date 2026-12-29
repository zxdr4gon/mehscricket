import { useMemo, useState } from 'react';
import { usePreferences } from '../app/usePreferences';
import { MatchListItem } from '../components/matches/MatchItem';
import { EmptyStats, StatsMessage } from '../components/stats/StatsMessage';
import { StatsPageFrame } from '../components/stats/StatsPageFrame';
import { useSeasonData } from '../data/refresh/useSeasonData';
import { matchIdsByRow } from '../domain/cricket/matchIds';
import { filterByResult, orderMatches } from '../domain/cricket/matchSeries';
import type { MatchResult } from '../domain/cricket/result';

type ResultFilter = 'ALL' | MatchResult;
type Order = 'newest' | 'oldest';

const FILTERS: { value: ResultFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'WIN', label: 'Won' },
  { value: 'LOSS', label: 'Lost' },
  { value: 'TIE', label: 'Tied' },
  { value: 'NO RESULT', label: 'No result' },
];

export function MatchesPage() {
  const { season } = usePreferences();
  const { dataset, status, error } = useSeasonData();
  const [filter, setFilter] = useState<ResultFilter>('ALL');
  const [order, setOrder] = useState<Order>('newest');

  const ids = useMemo(() => (dataset ? matchIdsByRow(dataset.matches) : new Map<number, string>()), [dataset]);
  const visible = useMemo(
    () => (dataset ? orderMatches(filterByResult(dataset.matches, filter), order) : []),
    [dataset, filter, order],
  );

  if (!dataset) {
    return (
      <StatsPageFrame title="Matches" seasonLabel={season.label}>
        {status === 'error' ? (
          <StatsMessage kind="error" message={error ?? undefined} />
        ) : (
          <StatsMessage kind="loading" />
        )}
      </StatsPageFrame>
    );
  }

  return (
    <StatsPageFrame title="Matches" seasonLabel={season.label}>
      <div className="filter-row" role="group" aria-label="Filter by result">
        {FILTERS.map((f) => {
          const count = filterByResult(dataset.matches, f.value).length;
          return (
            <button
              key={f.value}
              type="button"
              className="filter-chip"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
            >
              {f.label} <span className="filter-count">{count}</span>
            </button>
          );
        })}
      </div>
      <div className="filter-row" role="group" aria-label="Order">
        <button type="button" className="filter-chip" aria-pressed={order === 'newest'} onClick={() => setOrder('newest')}>
          Newest first
        </button>
        <button type="button" className="filter-chip" aria-pressed={order === 'oldest'} onClick={() => setOrder('oldest')}>
          Oldest first
        </button>
      </div>

      {dataset.matches.length === 0 ? (
        <EmptyStats message="No matches recorded for this season yet." />
      ) : visible.length === 0 ? (
        <EmptyStats message="No matches with this result in this season." />
      ) : (
        <div className="home-card">
          <ol className="match-list">
            {visible.map((match) => (
              <MatchListItem key={match.row} match={match} href={`/matches/${ids.get(match.row)}`} />
            ))}
          </ol>
        </div>
      )}
    </StatsPageFrame>
  );
}
