import { usePreferences } from '../app/usePreferences';

interface PlaceholderPageProps {
  title: string;
}

/**
 * Phase 1 placeholder. Real page content arrives in later phases
 * (see docs/12-development-roadmap.md).
 */
function PlaceholderPage({ title }: PlaceholderPageProps) {
  const { season } = usePreferences();

  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title" className="page-title">
        {title}
      </h1>
      <p className="page-meta">Season {season.label}</p>
      <div className="placeholder-card">
        <p>This section is coming soon.</p>
      </div>
    </section>
  );
}

export function HomePage() {
  return <PlaceholderPage title="Home" />;
}

export function BattingPage() {
  return <PlaceholderPage title="Batting" />;
}

export function BowlingPage() {
  return <PlaceholderPage title="Bowling" />;
}

export function MatchesPage() {
  return <PlaceholderPage title="Matches" />;
}

export function PlayersPage() {
  return <PlaceholderPage title="Players" />;
}

export function NotFoundPage() {
  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title" className="page-title">
        Page not found
      </h1>
      <p>
        <a href="/">Go to the home page</a>
      </p>
    </section>
  );
}
