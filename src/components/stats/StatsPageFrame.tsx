import type { ReactNode } from 'react';
import { TEAM } from '../../config/team';

interface StatsPageFrameProps {
  title: string;
  seasonLabel: string;
  children: ReactNode;
}

/** Hero band and heading block shared by the season-based statistics pages. */
export function StatsPageFrame({ title, seasonLabel, children }: StatsPageFrameProps) {
  return (
    <section aria-labelledby="page-title" className="stats-page">
      <header className="page-hero">
        <img className="hero-logo" src={TEAM.logoSrc} alt="" width={120} height={120} />
        <h1 id="page-title" className="page-title">
          {title}
        </h1>
        <p className="page-meta">Season {seasonLabel}</p>
      </header>
      {children}
    </section>
  );
}
