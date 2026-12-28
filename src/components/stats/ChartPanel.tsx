import type { ReactNode } from 'react';

interface ChartPanelProps {
  title: string;
  /** One-sentence description of what the chart shows. */
  description: string;
  /** Plain-language summary of the data, for assistive technology. */
  summary: string;
  /** Whether there are enough valid values to draw the chart. */
  hasEnoughData: boolean;
  /** Shown instead of the chart when there is not enough data. */
  insufficientMessage: string;
  children: ReactNode;
}

export function ChartPanel({
  title,
  description,
  summary,
  hasEnoughData,
  insufficientMessage,
  children,
}: ChartPanelProps) {
  const headingId = `chart-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <section className="chart-panel" aria-labelledby={headingId}>
      <h3 id={headingId} className="chart-title">
        {title}
      </h3>
      <p className="chart-description">{description}</p>
      {hasEnoughData ? (
        <>
          <div className="chart-frame" role="img" aria-label={`${title}. ${summary}`}>
            {children}
          </div>
          <p className="chart-summary">{summary}</p>
        </>
      ) : (
        <p className="chart-empty">{insufficientMessage}</p>
      )}
    </section>
  );
}
