import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { BucketCount } from '../../domain/cricket/charts';
import type { ChartPalette } from './chartPalette';

interface DistributionChartProps {
  data: BucketCount[];
  xLabel: string;
  palette: ChartPalette;
}

export function DistributionChart({ data, xLabel, palette }: DistributionChartProps) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        <CartesianGrid stroke={palette.grid} vertical={false} />
        <XAxis
          dataKey="label"
          stroke={palette.axis}
          tick={{ fill: palette.axis, fontSize: 12 }}
          label={{ value: xLabel, position: 'insideBottom', offset: -2, fill: palette.axis, fontSize: 12 }}
          height={44}
        />
        <YAxis
          allowDecimals={false}
          stroke={palette.axis}
          tick={{ fill: palette.axis, fontSize: 12 }}
          width={36}
        />
        <Tooltip
          cursor={{ fill: palette.grid }}
          contentStyle={{ background: palette.surface, border: `1px solid ${palette.border}`, color: palette.text }}
          formatter={(value) => [value, 'Players']}
        />
        <Bar dataKey="count" fill={palette.accent} radius={[4, 4, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
