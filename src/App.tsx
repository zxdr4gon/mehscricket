import { lazy, Suspense } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { PreferencesProvider } from './app/PreferencesProvider';
import { matchIdFromPath } from './app/router';
import { RouteContext } from './app/routeContext';
import { useRoute } from './app/useRoute';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { SeasonDataProvider } from './data/refresh/SeasonDataProvider';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/pages';

// The statistics pages use Recharts. Loading them on demand keeps the first visit light.
const BattingPage = lazy(() => import('./pages/BattingPage').then((m) => ({ default: m.BattingPage })));
const BowlingPage = lazy(() => import('./pages/BowlingPage').then((m) => ({ default: m.BowlingPage })));
const MatchesPage = lazy(() => import('./pages/MatchesPage').then((m) => ({ default: m.MatchesPage })));
const MatchDetailPage = lazy(() => import('./pages/MatchDetailPage').then((m) => ({ default: m.MatchDetailPage })));
const PlayersPage = lazy(() => import('./pages/PlayersPage').then((m) => ({ default: m.PlayersPage })));
const ComparePage = lazy(() => import('./pages/ComparePage').then((m) => ({ default: m.ComparePage })));
const CardPage = lazy(() => import('./pages/CardPage').then((m) => ({ default: m.CardPage })));

export default function App() {
  return (
    <PreferencesProvider>
      <AppShell />
    </PreferencesProvider>
  );
}

function AppShell() {
  const route = useRoute();
  const { path, navigate } = route;

  return (
    <RouteContext.Provider value={route}>
      <SeasonDataProvider path={path}>
        <div className="app-shell">
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Header currentPath={path} onNavigate={navigate} />
          <main id="main" className="container main">
            <Suspense fallback={<p className="page-meta">Loading…</p>}>{renderPage(path)}</Suspense>
          </main>
          <Footer />
        </div>
        <Analytics />
      </SeasonDataProvider>
    </RouteContext.Provider>
  );
}

function renderPage(path: string) {
  const matchId = matchIdFromPath(path);
  if (matchId !== null) return <MatchDetailPage matchId={matchId} />;

  switch (path) {
    case '/':
      return <HomePage />;
    case '/batting':
      return <BattingPage />;
    case '/bowling':
      return <BowlingPage />;
    case '/matches':
      return <MatchesPage />;
    case '/players':
      return <PlayersPage />;
    case '/compare':
      return <ComparePage />;
    case '/card':
      return <CardPage />;
    default:
      return <NotFoundPage />;
  }
}
