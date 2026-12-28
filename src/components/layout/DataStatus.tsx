import { useSeasonData } from '../../data/refresh/useSeasonData';

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function DataStatus() {
  const { status, lastUpdated, refreshing, error, refresh } = useSeasonData();

  let summary: string;
  if (lastUpdated) {
    summary = `Last updated ${formatTime(lastUpdated)}`;
  } else if (status === 'error') {
    summary = 'Statistics unavailable';
  } else {
    summary = 'Loading statistics…';
  }

  return (
    <div className="data-status">
      <p aria-live="polite">{summary}</p>
      {error && <p className="data-error" role="alert">{error}</p>}
      <button type="button" className="text-button" onClick={refresh} disabled={refreshing}>
        {refreshing ? 'Refreshing…' : 'Refresh data'}
      </button>
    </div>
  );
}
