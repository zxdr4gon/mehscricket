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
import { CARD_TYPES, DEFAULT_CARD_TYPE, type CardType } from '../domain/cricket/rating';

type Mode = 'automatic' | 'manual';

const TYPE_PARAM: Record<CardType, string> = {
  'All-Rounder': 'all-rounder',
  Batter: 'batter',
  Bowler: 'bowler',
};

function cardTypeFrom(param: string | null): CardType {
  return CARD_TYPES.find((type) => TYPE_PARAM[type] === param) ?? DEFAULT_CARD_TYPE;
}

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
  const cardType = cardTypeFrom(params.get('type'));

  const players = useMemo(() => (dataset ? buildPlayers(dataset.batting, dataset.bowling) : []), [dataset]);
  const selected = players.find((p) => p.key === requestedPlayer) ?? null;

  const model: PlayerCardModel | null = useMemo(() => {
    if (mode === 'manual') return cardFromManual(entry, season.label, cardType);
    if (!selected) return null;
    return cardFromProfile(selected, season.label, displayPhotoUrl(selected.photoUrl), cardType);
  }, [mode, entry, selected, season.label, cardType]);

  /** Moves to a card URL that keeps the current card type unless the target sets one. */
  function go(target: { mode?: Mode; player?: string | null; type?: CardType }) {
    const next = new URLSearchParams();
    const nextMode = target.mode ?? mode;
    if (nextMode === 'manual') next.set('mode', 'manual');
    const player = target.player !== undefined ? target.player : requestedPlayer;
    if (nextMode === 'automatic' && player) next.set('player', player);
    next.set('type', TYPE_PARAM[target.type ?? cardType]);
    navigate(`/card?${next.toString()}`, { replace: true, scroll: false });
  }

  const modeSwitch = (
    <div className="card-modes" role="group" aria-label="Card source">
      <button type="button" className="card-mode" aria-pressed={mode === 'automatic'} onClick={() => go({ mode: 'automatic' })}>
        From the spreadsheet
      </button>
      <button type="button" className="card-mode" aria-pressed={mode === 'manual'} onClick={() => go({ mode: 'manual' })}>
        Enter manually
      </button>
    </div>
  );

  const typeSwitch = (
    <div className="card-modes" role="group" aria-label="Card type">
      {CARD_TYPES.map((type) => (
        <button
          key={type}
          type="button"
          className="card-mode"
          aria-pressed={cardType === type}
          onClick={() => go({ type })}
        >
          {type}
        </button>
      ))}
    </div>
  );

  if (mode === 'manual') {
    return (
      <StatsPageFrame title="Player card" seasonLabel={season.label}>
        <div className="card-layout">
          <div className="card-controls">
            {modeSwitch}
            {typeSwitch}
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
          {typeSwitch}
          <div className="card-field">
            <label htmlFor="card-player">Player</label>
            <select
              id="card-player"
              value={selected?.key ?? ''}
              onChange={(event) => go({ player: event.target.value || null })}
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
