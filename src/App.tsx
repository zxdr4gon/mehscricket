import { lazy, Suspense } from 'react';
import { PreferencesProvider } from './app/PreferencesProvider';
import { useRoute } from './app/useRoute';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { SeasonDataProvider } from './data/refresh/SeasonDataProvider';
import { HomePage } from './pages/HomePage';
import { MatchesPage, NotFoundPage, PlayersPage } from './pages/pages';

// The statistics pages use Recharts. Loading them on demand keeps the first visit light.
const BattingPage = lazy(() => import('./pages/BattingPage').then((m) => ({ default: m.BattingPage })));
const BowlingPage = lazy(() => import('./pages/BowlingPage').then((m) => ({ default: m.BowlingPage })));

export default function App() {
  return (
    <PreferencesProvider>
      <AppShell />
    </PreferencesProvider>
  );
}

function AppShell() {
  const { path, navigate } = useRoute();

  return (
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
    </SeasonDataProvider>
  );
}

function renderPage(path: string) {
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
    default:
      return <NotFoundPage />;
  }
}
