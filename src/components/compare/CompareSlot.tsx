import { PlayerAvatar } from '../players/PlayerAvatar';
import type { PlayerProfile } from '../../domain/cricket/players';

export interface SlotOption {
  key: string;
  label: string;
}

interface CompareSlotProps {
  id: string;
  label: string;
  player: PlayerProfile | null;
  options: readonly SlotOption[];
  onChoose: (key: string | null) => void;
}

/** One side of the comparison: photo or initials, a player selector, and a clear control. */
export function CompareSlot({ id, label, player, options, onChoose }: CompareSlotProps) {
  return (
    <div className="compare-slot">
      <div className="compare-slot-top">
        {player ? (
          <PlayerAvatar name={player.name} photoUrl={player.photoUrl} />
        ) : (
          <span className="player-avatar player-avatar-card compare-empty-avatar" aria-hidden="true" />
        )}
        <div className="field compare-select">
          <label htmlFor={id}>{label}</label>
          <select id={id} value={player?.key ?? ''} onChange={(event) => onChoose(event.target.value || null)}>
            <option value="">Select a player</option>
            {options.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {player && (
        <button type="button" className="text-button compare-clear" onClick={() => onChoose(null)}>
          Clear
        </button>
      )}
    </div>
  );
}
