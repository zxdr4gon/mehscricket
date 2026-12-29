import { useMemo, useState } from 'react';
import { handleInternalLink } from '../app/internalLink';
import { useRouteContext } from '../app/routeContext';
import { usePreferences } from '../app/usePreferences';
import { PlayerAvatar } from '../components/players/PlayerAvatar';
import { PlayerOverlay } from '../components/players/PlayerOverlay';
import { EmptyStats, StatsMessage } from '../components/stats/StatsMessage';
import { StatsPageFrame } from '../components/stats/StatsPageFrame';
import { useSeasonData } from '../data/refresh/useSeasonData';
import { buildPlayers, filterAndSortPlayers, PLAYER_SORTS, type PlayerProfile, type PlayerSort } from '../domain/cricket/players';
import { displayValue } from '../domain/cricket/values';

function playerLink(key: string): string {
  return `/players?player=${encodeURIComponent(key)}`;
}

function PlayerCard({ player }: { player: PlayerProfile }) {
  const { navigate } = useRouteContext();
  const target = playerLink(player.key);
  return (
    <li className="player-grid-item">
      <a
        className="player-card"
        href={target}
        onClick={(event) => handleInternalLink(event, target, navigate, { scroll: false })}
      >
        <span className="player-card-top">
          <PlayerAvatar name={player.name} photoUrl={player.photoUrl} />
          <span>
            <span className="player-card-name">{player.name}</span>
            {player.role !== 'Neither' && <span className="player-card-role">{player.role}</span>}
          </span>
        </span>
        <span className="player-card-stats">
          <span>
            <b>{player.battingPlayed && player.batting ? displayValue(player.batting.runs) : '-'}</b>
            <small>Runs</small>
          </span>
          <span>
            <b>{player.bowlingPlayed && player.bowling ? displayValue(player.bowling.wickets) : '-'}</b>
            <small>Wickets</small>
          </span>
          <span>
            <b>{player.batting ? displayValue(player.batting.catches) : '-'}</b>
            <small>Catches</small>
          </span>
        </span>
      </a>
    </li>
  );
}

export function PlayersPage() {
  const { season } = usePreferences();
  const { dataset, status, error } = useSeasonData();
  const { search, navigate } = useRouteContext();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<PlayerSort>('name');

  const players = useMemo(() => (dataset ? buildPlayers(dataset.batting, dataset.bowling) : []), [dataset]);
  const visible = useMemo(() => filterAndSortPlayers(players, query, sort), [players, query, sort]);

  // The open profile lives in the URL (?player=key), so it survives reloads and season switches.
  const openKey = new URLSearchParams(search).get('player');
  const openPlayer = openKey ? (players.find((p) => p.key === openKey) ?? null) : null;

  const closeProfile = () => navigate('/players', { replace: true, scroll: false });

  if (!dataset) {
    return (
      <StatsPageFrame title="Players" seasonLabel={season.label}>
        {status === 'error' ? (
          <StatsMessage kind="error" message={error ?? undefined} />
        ) : (
          <StatsMessage kind="loading" />
        )}
      </StatsPageFrame>
    );
  }

  return (
    <StatsPageFrame title="Players" seasonLabel={season.label}>
      <div className="directory-controls">
        <div className="field">
          <label htmlFor="player-search">Search players</label>
          <input
            id="player-search"
            type="search"
            value={query}
            placeholder="Search by name"
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="player-sort">Sort by</label>
          <select id="player-sort" value={sort} onChange={(event) => setSort(event.target.value as PlayerSort)}>
            {PLAYER_SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="compare-entry">
        <a
          className="text-button"
          href="/compare"
          onClick={(event) => handleInternalLink(event, '/compare', navigate, { scroll: false })}
        >
          Compare players
        </a>
        <a
          className="text-button card-entry"
          href="/card"
          onClick={(event) => handleInternalLink(event, '/card', navigate, { scroll: false })}
        >
          Player card
        </a>
      </p>

      <p className="page-meta" aria-live="polite">
        {visible.length} of {players.length} {players.length === 1 ? 'player' : 'players'}
      </p>

      {players.length === 0 ? (
        <EmptyStats message="No players recorded for this season yet." />
      ) : visible.length === 0 ? (
        <EmptyStats message="No players match your search." />
      ) : (
        <ul className="player-grid">
          {visible.map((player) => (
            <PlayerCard key={player.key} player={player} />
          ))}
        </ul>
      )}

      {openKey !== null && (
        <PlayerOverlay
          profile={openPlayer}
          missingKey={openKey}
          seasonLabel={season.label}
          onClose={closeProfile}
        />
      )}
    </StatsPageFrame>
  );
}
