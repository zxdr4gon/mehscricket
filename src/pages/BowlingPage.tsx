import { useMemo, type ReactNode } from 'react';
import { ChartPanel } from '../components/stats/ChartPanel';
import { DistributionChart } from '../components/stats/DistributionChart';
import { chartPalette } from '../components/stats/chartPalette';
import { Leaderboard } from '../components/stats/Leaderboard';
import { ScatterPlot } from '../components/stats/ScatterChart';
import { SortableTable, type TableColumn } from '../components/stats/SortableTable';
import { EmptyStats, StatsMessage } from '../components/stats/StatsMessage';
import { StatsPageFrame } from '../components/stats/StatsPageFrame';
import { StatTile } from '../components/stats/StatTile';
import { usePreferences } from '../app/usePreferences';
import { useSeasonData } from '../data/refresh/useSeasonData';
import type { BowlingRecord } from '../data/types';
import { formatCount, formatDecimal } from '../domain/cricket/format';
import {
  MIN_CHART_POINTS,
  WICKET_BUCKETS,
  distribution,
  hasEnoughPoints,
  scatterPoints,
} from '../domain/cricket/charts';
import { bowlingOverview, leaderboard, measureOf } from '../domain/cricket/stats';
import { displayValue, valueOrNull } from '../domain/cricket/values';

const num = (cell: BowlingRecord['wickets']) => valueOrNull(cell);

const COLUMNS: TableColumn<BowlingRecord>[] = [
  { key: 'player', label: 'Player', sortValue: (r) => r.player, display: (r) => r.player, firstSort: 'asc', stickyStart: true },
  { key: 'matches', label: 'M', description: 'Matches', sortValue: (r) => num(r.matches), display: (r) => displayValue(r.matches), firstSort: 'desc' },
  { key: 'innings', label: 'Inn', description: 'Innings', sortValue: (r) => num(r.innings), display: (r) => displayValue(r.innings), firstSort: 'desc' },
  { key: 'wickets', label: 'Wkts', description: 'Wickets', sortValue: (r) => num(r.wickets), display: (r) => displayValue(r.wickets), firstSort: 'desc' },
  // Overs sort by total balls so 6.2 ranks correctly; the cell shows the source notation.
  { key: 'overs', label: 'Overs', sortValue: (r) => num(r.overs), display: (r) => displayValue(r.overs), firstSort: 'desc' },
  { key: 'runsConceded', label: 'Runs', description: 'Runs conceded', sortValue: (r) => num(r.runsConceded), display: (r) => displayValue(r.runsConceded), firstSort: 'desc' },
  { key: 'economy', label: 'Econ', description: 'Economy rate', sortValue: (r) => num(r.economy), display: (r) => displayValue(r.economy), firstSort: 'asc' },
  { key: 'average', label: 'Ave', description: 'Bowling average', sortValue: (r) => num(r.average), display: (r) => displayValue(r.average), firstSort: 'asc' },
  { key: 'strikeRate', label: 'S/R', description: 'Bowling strike rate', sortValue: (r) => num(r.strikeRate), display: (r) => displayValue(r.strikeRate), firstSort: 'asc' },
];

const WICKETS = (r: BowlingRecord) => measureOf(r.wickets);
const AVERAGE = (r: BowlingRecord) => measureOf(r.average);
const ECONOMY = (r: BowlingRecord) => measureOf(r.economy);
const STRIKE = (r: BowlingRecord) => measureOf(r.strikeRate);

export function BowlingPage() {
  const { season, theme } = usePreferences();
  const { dataset, status, error } = useSeasonData();
  const palette = chartPalette(theme);

  const derived = useMemo(() => {
    if (!dataset) return null;
    const rows = dataset.bowling;
    const overview = bowlingOverview(rows);
    const wicketValues = rows.map((r) => valueOrNull(r.wickets)).filter((v): v is number => v !== null);
    const wicketCounts = distribution(wicketValues, WICKET_BUCKETS);
    const wicketsEconomy = scatterPoints(
      rows,
      (r) => valueOrNull(r.wickets),
      (r) => valueOrNull(r.economy),
    );
    return {
      rows,
      overview,
      wicketCounts,
      wicketValid: wicketValues.length,
      wicketsEconomy,
      leaders: {
        wickets: leaderboard(rows, WICKETS, 'high'),
        average: leaderboard(rows, AVERAGE, 'low'),
        economy: leaderboard(rows, ECONOMY, 'low'),
        strikeRate: leaderboard(rows, STRIKE, 'low'),
      },
    };
  }, [dataset]);

  const frame = (children: ReactNode) => (
    <StatsPageFrame title="Bowling" seasonLabel={season.label}>
      {children}
    </StatsPageFrame>
  );

  if (!dataset || !derived) {
    return frame(
      status === 'error' ? (
        <StatsMessage kind="error" message={error ?? undefined} />
      ) : (
        <StatsMessage kind="loading" />
      ),
    );
  }

  if (derived.rows.length === 0) {
    return frame(<EmptyStats message="No bowling records for this season yet." />);
  }

  const { overview, leaders, wicketCounts, wicketsEconomy } = derived;

  return frame(
    <>
      <h2 className="section-title">Season overview</h2>
      <div className="stat-grid">
        <StatTile label="Total wickets" value={formatCount(overview.totalWickets)} hint="Sum of player wickets" />
        <StatTile
          label="Team bowling average"
          value={formatDecimal(overview.team?.average ?? null)}
          hint="Runs conceded ÷ wickets"
        />
        <StatTile
          label="Team economy"
          value={formatDecimal(overview.team?.economy ?? null)}
          hint="Runs conceded ÷ overs"
        />
        <StatTile
          label="Team bowling strike rate"
          value={formatDecimal(overview.team?.strikeRate ?? null)}
          hint="Balls bowled ÷ wickets"
        />
      </div>
      <p className="stats-footnote">
        {overview.team
          ? 'Team figures are calculated from the season totals of runs conceded, wickets and balls (overs = balls ÷ 6). They are not averages of player figures.'
          : `Team bowling average, economy and strike rate are not calculated because runs, wickets or balls are blank or invalid for: ${overview.incompletePlayers.join(', ') || 'no rows loaded'}. Blank values are never treated as zero.`}
      </p>

      <h2 className="section-title">Leaderboards</h2>
      <div className="leaderboard-grid">
        <Leaderboard title="Most wickets" entries={leaders.wickets} />
        <Leaderboard title="Best bowling average" entries={leaders.average} />
        <Leaderboard title="Best economy" entries={leaders.economy} />
        <Leaderboard title="Best bowling strike rate" entries={leaders.strikeRate} />
      </div>

      <h2 className="section-title">All bowling statistics</h2>
      <p className="stats-footnote">
        Sorted by most wickets by default. Select a column heading to sort; select it again to reverse. Missing values stay at the bottom.
      </p>
      <SortableTable<BowlingRecord>
        caption={`Bowling statistics, season ${season.label}`}
        columns={COLUMNS}
        rows={derived.rows}
        rowKey={(r) => r.player}
        nameOf={(r) => r.player}
        defaultSortKey="wickets"
        defaultDirection="desc"
      />

      <h2 className="section-title">Charts</h2>
      <div className="chart-grid">
        <ChartPanel
          title="Wickets distribution"
          description="How many bowlers took each range of wickets."
          summary={`Bowlers per range: ${wicketCounts.map((b) => `${b.label} ${b.count}`).join(', ')}.`}
          hasEnoughData={derived.wicketValid >= MIN_CHART_POINTS}
          insufficientMessage={`This chart needs at least ${MIN_CHART_POINTS} bowlers with recorded wickets.`}
        >
          <DistributionChart data={wicketCounts} xLabel="Wickets" palette={palette} />
        </ChartPanel>
        <ChartPanel
          title="Wickets versus economy"
          description="Each point is one bowler: wickets taken against the supplied economy rate."
          summary={`${wicketsEconomy.length} bowlers plotted.`}
          hasEnoughData={hasEnoughPoints(wicketsEconomy.length)}
          insufficientMessage={`This chart needs at least ${MIN_CHART_POINTS} bowlers with both wickets and economy recorded.`}
        >
          <ScatterPlot points={wicketsEconomy} xLabel="Wickets" yLabel="Economy" palette={palette} />
        </ChartPanel>
      </div>
    </>,
  );
}
