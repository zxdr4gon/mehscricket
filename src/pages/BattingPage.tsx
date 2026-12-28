import { useMemo, type ReactNode } from 'react';
import { DistributionChart } from '../components/stats/DistributionChart';
import { ChartPanel } from '../components/stats/ChartPanel';
import { chartPalette } from '../components/stats/chartPalette';
import { Leaderboard } from '../components/stats/Leaderboard';
import { ScatterPlot } from '../components/stats/ScatterChart';
import { SortableTable, type TableColumn } from '../components/stats/SortableTable';
import { EmptyStats, StatsMessage } from '../components/stats/StatsMessage';
import { StatsPageFrame } from '../components/stats/StatsPageFrame';
import { StatTile } from '../components/stats/StatTile';
import { usePreferences } from '../app/usePreferences';
import { useSeasonData } from '../data/refresh/useSeasonData';
import type { BattingRecord } from '../data/types';
import { formatCalculated, formatCount } from '../domain/cricket/format';
import {
  MIN_CHART_POINTS,
  RUNS_BUCKETS,
  distribution,
  hasEnoughPoints,
  scatterPoints,
} from '../domain/cricket/charts';
import {
  battingOverview,
  foursAndSixes,
  leaderboard,
  measureOf,
} from '../domain/cricket/stats';
import { displayValue, valueOrNull } from '../domain/cricket/values';

const num = (cell: BattingRecord['runs']) => valueOrNull(cell);

const COLUMNS: TableColumn<BattingRecord>[] = [
  { key: 'player', label: 'Player', sortValue: (r) => r.player, display: (r) => r.player, firstSort: 'asc', stickyStart: true },
  { key: 'matches', label: 'M', description: 'Matches', sortValue: (r) => num(r.matches), display: (r) => displayValue(r.matches), firstSort: 'desc' },
  { key: 'innings', label: 'Inn', description: 'Innings', sortValue: (r) => num(r.innings), display: (r) => displayValue(r.innings), firstSort: 'desc' },
  { key: 'runs', label: 'Runs', sortValue: (r) => num(r.runs), display: (r) => displayValue(r.runs), firstSort: 'desc' },
  { key: 'balls', label: 'Balls', sortValue: (r) => num(r.balls), display: (r) => displayValue(r.balls), firstSort: 'desc' },
  { key: 'strikeRate', label: 'S/R', description: 'Strike rate', sortValue: (r) => num(r.strikeRate), display: (r) => displayValue(r.strikeRate), firstSort: 'desc' },
  { key: 'average', label: 'Ave', description: 'Average', sortValue: (r) => num(r.average), display: (r) => displayValue(r.average), firstSort: 'desc' },
  { key: 'notOuts', label: 'NO', description: 'Not outs', sortValue: (r) => num(r.notOuts), display: (r) => displayValue(r.notOuts), firstSort: 'desc' },
  { key: 'fours', label: '4s', description: 'Fours', sortValue: (r) => num(r.fours), display: (r) => displayValue(r.fours), firstSort: 'desc' },
  { key: 'sixes', label: '6s', description: 'Sixes', sortValue: (r) => num(r.sixes), display: (r) => displayValue(r.sixes), firstSort: 'desc' },
  { key: 'tens', label: '10s', description: '10s, as supplied in the spreadsheet', sortValue: (r) => num(r.tens), display: (r) => displayValue(r.tens), firstSort: 'desc' },
  { key: 'highScore', label: 'HS', description: 'Highest score', sortValue: (r) => num(r.highScore), display: (r) => displayValue(r.highScore), firstSort: 'desc' },
  { key: 'catches', label: 'Ct', description: 'Catches', sortValue: (r) => num(r.catches), display: (r) => displayValue(r.catches), firstSort: 'desc' },
];

const RUNS_TEXT = (r: BattingRecord) => measureOf(r.runs);
const AVERAGE_TEXT = (r: BattingRecord) => measureOf(r.average);
const STRIKE_TEXT = (r: BattingRecord) => measureOf(r.strikeRate);

export function BattingPage() {
  const { season, theme } = usePreferences();
  const { dataset, status, error } = useSeasonData();
  const palette = chartPalette(theme);

  const derived = useMemo(() => {
    if (!dataset) return null;
    const rows = dataset.batting;
    const overview = battingOverview(rows);
    const boundaryEligible = rows.filter((r) => foursAndSixes(r) !== null).length;
    const runsCounts = distribution(
      rows.map((r) => valueOrNull(r.runs)).filter((v): v is number => v !== null),
      RUNS_BUCKETS,
    );
    const runsPlotted = scatterPoints(
      rows,
      (r) => valueOrNull(r.runs),
      (r) => valueOrNull(r.strikeRate),
    );
    return {
      rows,
      overview,
      boundaryEligible,
      runsCounts,
      runsPlotted,
      runsValid: runsCounts.reduce((sum, b) => sum + b.count, 0),
      leaders: {
        runs: leaderboard(rows, RUNS_TEXT, 'high'),
        average: leaderboard(rows, AVERAGE_TEXT, 'high'),
        strikeRate: leaderboard(rows, STRIKE_TEXT, 'high'),
        boundaries: leaderboard(rows, foursAndSixes, 'high'),
      },
    };
  }, [dataset]);

  const frame = (children: ReactNode) => (
    <StatsPageFrame title="Batting" seasonLabel={season.label}>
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
    return frame(<EmptyStats message="No batting records for this season yet." />);
  }

  const { overview, leaders, runsCounts, runsPlotted } = derived;

  return frame(
    <>
      <h2 className="section-title">Season overview</h2>
      <div className="stat-grid">
        <StatTile label="Total runs" value={formatCount(overview.totalRuns)} hint="Sum of player runs" />
        <StatTile label="Batting average" value={formatCalculated(overview.average, 2)} hint="Calculated: runs ÷ dismissals" />
        <StatTile label="Strike rate" value={formatCalculated(overview.strikeRate, 2)} hint="Calculated: runs × 100 ÷ balls" />
        <StatTile label="Highest score" value={formatCount(overview.highestScore)} hint="Highest individual score" />
      </div>
      <p className="stats-footnote">Team figures are calculated from the table rows that have the values needed.</p>

      <h2 className="section-title">Leaderboards</h2>
      <div className="leaderboard-grid">
        <Leaderboard title="Most runs" entries={leaders.runs} />
        <Leaderboard title="Best average" entries={leaders.average} />
        <Leaderboard title="Best strike rate" entries={leaders.strikeRate} />
        <Leaderboard
          title="Most boundaries"
          entries={leaders.boundaries}
          note={`Fours plus sixes. Based on ${derived.boundaryEligible} of ${derived.rows.length} players with both 4s and 6s recorded. The 10s column is excluded until its meaning is confirmed.`}
        />
      </div>

      <h2 className="section-title">All batting statistics</h2>
      <p className="stats-footnote">
        Sorted by most runs by default. Select a column heading to sort; select it again to reverse. Missing values stay at the bottom.
      </p>
      <SortableTable<BattingRecord>
        caption={`Batting statistics, season ${season.label}`}
        columns={COLUMNS}
        rows={derived.rows}
        rowKey={(r) => r.player}
        nameOf={(r) => r.player}
        defaultSortKey="runs"
        defaultDirection="desc"
      />

      <h2 className="section-title">Charts</h2>
      <div className="chart-grid">
        <ChartPanel
          title="Runs distribution"
          description="How many players fall into each runs range."
          summary={`Players per range: ${runsCounts.map((b) => `${b.label} ${b.count}`).join(', ')}.`}
          hasEnoughData={derived.runsValid >= MIN_CHART_POINTS}
          insufficientMessage={`This chart needs at least ${MIN_CHART_POINTS} players with recorded runs.`}
        >
          <DistributionChart data={runsCounts} xLabel="Runs" palette={palette} />
        </ChartPanel>
        <ChartPanel
          title="Runs versus strike rate"
          description="Each point is one player: runs scored against the supplied strike rate."
          summary={`${runsPlotted.length} players plotted.`}
          hasEnoughData={hasEnoughPoints(runsPlotted.length)}
          insufficientMessage={`This chart needs at least ${MIN_CHART_POINTS} players with both runs and strike rate recorded.`}
        >
          <ScatterPlot points={runsPlotted} xLabel="Runs" yLabel="Strike rate" palette={palette} />
        </ChartPanel>
      </div>
    </>,
  );
}
