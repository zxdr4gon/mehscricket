import { useSeasonData } from '../../data/refresh/useSeasonData';

interface StatsMessageProps {
  kind: 'loading' | 'error';
  message?: string;
}

/** Loading and error states for a statistics page. Errors offer a retry. */
export function StatsMessage({ kind, message }: StatsMessageProps) {
  const { refresh, refreshing } = useSeasonData();
  if (kind === 'loading') {
    return (
      <div className="stats-message" role="status">
        <p>Loading statistics…</p>
      </div>
    );
  }
  return (
    <div className="stats-message" role="alert">
      <p>{message ?? "The statistics couldn't be loaded. Check your connection and try again."}</p>
      <button type="button" className="text-button" onClick={refresh} disabled={refreshing}>
        {refreshing ? 'Trying again…' : 'Try again'}
      </button>
    </div>
  );
}

export function EmptyStats({ message }: { message: string }) {
  return (
    <div className="stats-message" role="status">
      <p>{message}</p>
    </div>
  );
}
