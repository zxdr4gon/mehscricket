import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { usePreferences } from '../../app/usePreferences';
import type { MatchRecord } from '../../data/types';
import { MIN_CHART_POINTS } from '../../domain/cricket/charts';
import { matchPoints, resultCounts } from '../../domain/cricket/matchSeries';
import { ChartPanel } from './ChartPanel';
import { chartPalette, type ChartPalette } from './chartPalette';

interface BarSeries {
  key: string;
  label: string;
  color: string;
}

type Row = Record<string, string | number | null>;

interface SeriesBarChartProps {
  data: Row[];
  xKey: string;
  series: BarSeries[];
  palette: ChartPalette;
}

function SeriesBarChart({ data, xKey, series, palette }: SeriesBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        <CartesianGrid stroke={palette.grid} vertical={false} />
        <XAxis dataKey={xKey} stroke={palette.axis} tick={{ fill: palette.axis, fontSize: 12 }} interval="preserveStartEnd" />
        <YAxis allowDecimals={false} stroke={palette.axis} tick={{ fill: palette.axis, fontSize: 12 }} width={36} />
        <Tooltip
          cursor={{ fill: palette.grid }}
          contentStyle={{ background: palette.surface, border: `1px solid ${palette.border}`, color: palette.text }}
        />
        {series.length > 1 && <Legend wrapperStyle={{ color: palette.text, fontSize: 12 }} />}
        {series.map((s) => (
          <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Season charts for the homepage. Each one is drawn only from recorded values (docs/06). */
export function HomeCharts({ matches }: { matches: MatchRecord[] }) {
  const { theme } = usePreferences();
  const palette = chartPalette(theme);
  const points = useMemo(() => matchPoints(matches), [matches]);
  const results = useMemo(() => resultCounts(matches), [matches]);

  const runsCount = points.filter((p) => p.runsScored !== null).length;
  const wicketsCount = points.filter((p) => p.wicketsTaken !== null).length;
  const bothCount = points.filter((p) => p.runsScored !== null && p.runsConceded !== null).length;
  const resultTotal = results.reduce((sum, r) => sum + r.count, 0);

  return (
    <div className="chart-grid">
      <ChartPanel
        title="Runs scored per match"
        description="Team runs in each match, oldest to newest."
        summary={`${runsCount} matches with a recorded score.`}
        hasEnoughData={runsCount >= MIN_CHART_POINTS}
        insufficientMessage={`This chart needs at least ${MIN_CHART_POINTS} matches with a recorded score.`}
      >
        <SeriesBarChart
          data={points.map((p) => ({ ...p }))}
          xKey="label"
          series={[{ key: 'runsScored', label: 'Runs scored', color: palette.accent }]}
          palette={palette}
        />
      </ChartPanel>

      <ChartPanel
        title="Wickets taken per match"
        description="Opponent wickets in each match, taken from the opponent score. Oldest to newest."
        summary={`${wicketsCount} matches with recorded wickets.`}
        hasEnoughData={wicketsCount >= MIN_CHART_POINTS}
        insufficientMessage={`This chart needs at least ${MIN_CHART_POINTS} matches with recorded wickets.`}
      >
        <SeriesBarChart
          data={points.map((p) => ({ ...p }))}
          xKey="label"
          series={[{ key: 'wicketsTaken', label: 'Wickets taken', color: palette.accent }]}
          palette={palette}
        />
      </ChartPanel>

      <ChartPanel
        title="Results"
        description="How many matches were won, lost, tied or had no result."
        summary={results.map((r) => `${r.label} ${r.count}`).join(', ') + '.'}
        hasEnoughData={resultTotal > 0}
        insufficientMessage="Results appear once matches have a recorded result."
      >
        <SeriesBarChart
          data={results.map((r) => ({ label: r.label, count: r.count }))}
          xKey="label"
          series={[{ key: 'count', label: 'Matches', color: palette.accent }]}
          palette={palette}
        />
      </ChartPanel>

      <ChartPanel
        title="Runs scored against runs conceded"
        description="Team runs and opponent runs for each match, oldest to newest."
        summary={`${bothCount} matches with both scores recorded.`}
        hasEnoughData={bothCount >= MIN_CHART_POINTS}
        insufficientMessage={`This chart needs at least ${MIN_CHART_POINTS} matches with both scores recorded.`}
      >
        <SeriesBarChart
          data={points.map((p) => ({ ...p }))}
          xKey="label"
          series={[
            { key: 'runsScored', label: 'Runs scored', color: palette.accent },
            { key: 'runsConceded', label: 'Runs conceded', color: palette.axis },
          ]}
          palette={palette}
        />
      </ChartPanel>
    </div>
  );
}
