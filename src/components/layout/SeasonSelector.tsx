import { SEASONS } from '../../config/seasons';
import { usePreferences } from '../../app/usePreferences';

export function SeasonSelector() {
  const { season, setSeasonId } = usePreferences();

  return (
    <div className="field">
      <label htmlFor="season-select">Season</label>
      <select
        id="season-select"
        value={season.id}
        onChange={(event) => setSeasonId(event.target.value)}
      >
        {SEASONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
