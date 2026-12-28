import type { ReactNode } from 'react';

interface StatsPageFrameProps {
  title: string;
  seasonLabel: string;
  children: ReactNode;
}

/** Common heading block for season-based statistics pages. */
export function StatsPageFrame({ title, seasonLabel, children }: StatsPageFrameProps) {
  return (
    <section aria-labelledby="page-title" className="stats-page">
      <h1 id="page-title" className="page-title">
        {title}
      </h1>
      <p className="page-meta">Season {seasonLabel}</p>
      {children}
    </section>
  );
}
