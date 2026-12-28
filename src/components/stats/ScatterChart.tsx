import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ScatterPoint } from '../../domain/cricket/charts';
import type { ChartPalette } from './chartPalette';

interface ScatterPlotProps {
  points: ScatterPoint[];
  xLabel: string;
  yLabel: string;
  palette: ChartPalette;
}

function PointTooltip({
  active,
  payload,
  palette,
}: {
  active?: boolean;
  payload?: { payload: ScatterPoint }[];
  palette: ChartPalette;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;
  return (
    <div
      className="chart-tooltip"
      style={{ background: palette.surface, border: `1px solid ${palette.border}`, color: palette.text }}
    >
      <strong>{point.player}</strong>
      <div>
        {point.x} · {point.y}
      </div>
    </div>
  );
}

export function ScatterPlot({ points, xLabel, yLabel, palette }: ScatterPlotProps) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ScatterChart margin={{ top: 8, right: 16, bottom: 24, left: 0 }}>
        <CartesianGrid stroke={palette.grid} />
        <XAxis
          type="number"
          dataKey="x"
          name={xLabel}
          stroke={palette.axis}
          tick={{ fill: palette.axis, fontSize: 12 }}
          label={{ value: xLabel, position: 'insideBottom', offset: -12, fill: palette.axis, fontSize: 12 }}
        />
        <YAxis
          type="number"
          dataKey="y"
          name={yLabel}
          stroke={palette.axis}
          tick={{ fill: palette.axis, fontSize: 12 }}
          width={44}
          label={{ value: yLabel, angle: -90, position: 'insideLeft', fill: palette.axis, fontSize: 12 }}
        />
        <Tooltip cursor={{ stroke: palette.axis }} content={<PointTooltip palette={palette} />} />
        <Scatter data={points} fill={palette.accent} isAnimationActive={false} />
      </ScatterChart>
    </ResponsiveContainer>
  );
}
