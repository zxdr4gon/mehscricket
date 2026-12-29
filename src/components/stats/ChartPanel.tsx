import type { ReactNode } from 'react';

interface ChartPanelProps {
  title: string;
  /** Plain-language summary of the data, read by assistive technology. */
  summary: string;
  /** Whether there are enough valid values to draw the chart. The panel is hidden when false. */
  hasEnoughData: boolean;
  children: ReactNode;
}

export function ChartPanel({ title, summary, hasEnoughData, children }: ChartPanelProps) {
  if (!hasEnoughData) return null;
  const headingId = `chart-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <section className="chart-panel" aria-labelledby={headingId}>
      <h3 id={headingId} className="chart-title">
        {title}
      </h3>
      <div className="chart-frame" role="img" aria-label={`${title}. ${summary}`}>
        {children}
      </div>
    </section>
  );
}
