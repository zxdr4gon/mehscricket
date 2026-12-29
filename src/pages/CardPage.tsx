import { useMemo, useState } from 'react';
import { useRouteContext } from '../app/routeContext';
import { usePreferences } from '../app/usePreferences';
import { ManualCardForm } from '../components/card/ManualCardForm';
import { PlayerCardPreview } from '../components/card/PlayerCardPreview';
import { StatsMessage } from '../components/stats/StatsMessage';
import { StatsPageFrame } from '../components/stats/StatsPageFrame';
import { useSeasonData } from '../data/refresh/useSeasonData';
import { displayPhotoUrl } from '../domain/cricket/photos';
import { buildPlayers, filterAndSortPlayers } from '../domain/cricket/players';
import {
  cardFromManual,
  cardFromProfile,
  emptyManualEntry,
  type ManualEntry,
  type PlayerCardModel,
} from '../domain/cricket/playerCard';

type Mode = 'automatic' | 'manual';

/**
 * Player card page. Automatic mode fills the card from the season's data. Manual mode uses only
 * what is typed on this page, which is never saved or written into the spreadsheet data.
 */
export function CardPage() {
  const { season } = usePreferences();
  const { dataset, status, error } = useSeasonData();
  const { search, navigate } = useRouteContext();
  const [entry, setEntry] = useState<ManualEntry>(emptyManualEntry);

  const params = new URLSearchParams(search);
  const mode: Mode = params.get('mode') === 'manual' ? 'manual' : 'automatic';
  const requestedPlayer = params.get('player');

  const players = useMemo(() => (dataset ? buildPlayers(dataset.batting, dataset.bowling) : []), [dataset]);
  const selected = players.find((p) => p.key === requestedPlayer) ?? null;

  const model: PlayerCardModel | null = useMemo(() => {
    if (mode === 'manual') return cardFromManual(entry, season.label);
    if (!selected) return null;
    return cardFromProfile(selected, season.label, displayPhotoUrl(selected.photoUrl));
  }, [mode, entry, selected, season.label]);

  function go(target: string) {
    navigate(target, { replace: true, scroll: false });
  }

  const modeSwitch = (
    <div className="card-modes" role="group" aria-label="Card source">
      <button
        type="button"
        className="card-mode"
        aria-pressed={mode === 'automatic'}
        onClick={() => go('/card')}
      >
        From the spreadsheet
      </button>
      <button
        type="button"
        className="card-mode"
        aria-pressed={mode === 'manual'}
        onClick={() => go('/card?mode=manual')}
      >
        Enter manually
      </button>
    </div>
  );

  if (mode === 'manual') {
    return (
      <StatsPageFrame title="Player card" seasonLabel={season.label}>
        <div className="card-layout">
          <div className="card-controls">
            {modeSwitch}
            <ManualCardForm value={entry} onChange={setEntry} />
            <button type="button" className="text-button card-clear" onClick={() => setEntry(emptyManualEntry())}>
              Clear
            </button>
          </div>
          {model && <PlayerCardPreview model={model} />}
        </div>
      </StatsPageFrame>
    );
  }

  if (!dataset) {
    return (
      <StatsPageFrame title="Player card" seasonLabel={season.label}>
        {status === 'error' ? <StatsMessage kind="error" message={error ?? undefined} /> : <StatsMessage kind="loading" />}
      </StatsPageFrame>
    );
  }

  const choices = filterAndSortPlayers(players, '', 'name');

  return (
    <StatsPageFrame title="Player card" seasonLabel={season.label}>
      <div className="card-layout">
        <div className="card-controls">
          {modeSwitch}
          <div className="card-field">
            <label htmlFor="card-player">Player</label>
            <select
              id="card-player"
              value={selected?.key ?? ''}
              onChange={(event) => {
                const key = event.target.value;
                go(key ? `/card?player=${encodeURIComponent(key)}` : '/card');
              }}
            >
              <option value="">Select a player</option>
              {choices.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        {model && <PlayerCardPreview model={model} />}
      </div>
    </StatsPageFrame>
  );
}
