import { useId } from 'react';
import {
  MANUAL_BATTING_FIELDS,
  MANUAL_BOWLING_FIELDS,
  type ManualBattingKey,
  type ManualBowlingKey,
  type ManualEntry,
} from '../../domain/cricket/playerCard';

interface ManualCardFormProps {
  value: ManualEntry;
  onChange: (next: ManualEntry) => void;
}

/**
 * Typed figures for a card made by hand. Values stay on this page only: they are never saved and
 * never written into the spreadsheet data.
 */
export function ManualCardForm({ value, onChange }: ManualCardFormProps) {
  const idBase = useId();

  function setBatting(key: ManualBattingKey, text: string) {
    onChange({ ...value, batting: { ...value.batting, [key]: text } });
  }

  function setBowling(key: ManualBowlingKey, text: string) {
    onChange({ ...value, bowling: { ...value.bowling, [key]: text } });
  }

  function setPhoto(file: File | null) {
    if (value.photoUrl) URL.revokeObjectURL(value.photoUrl);
    onChange({ ...value, photoUrl: file ? URL.createObjectURL(file) : null });
  }

  return (
    <form className="card-form" onSubmit={(event) => event.preventDefault()}>
      <div className="card-field">
        <label htmlFor={`${idBase}-name`}>Name</label>
        <input
          id={`${idBase}-name`}
          type="text"
          autoComplete="off"
          value={value.name}
          onChange={(event) => onChange({ ...value, name: event.target.value })}
        />
      </div>

      <div className="card-field">
        <label htmlFor={`${idBase}-photo`}>Photo (optional)</label>
        <input
          id={`${idBase}-photo`}
          type="file"
          accept="image/*"
          onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
        />
      </div>

      <fieldset className="card-fieldset">
        <legend>Batting</legend>
        <div className="card-grid">
          {MANUAL_BATTING_FIELDS.map((field) => (
            <div className="card-field" key={field.key}>
              <label htmlFor={`${idBase}-bat-${field.key}`}>{field.label}</label>
              <input
                id={`${idBase}-bat-${field.key}`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={value.batting[field.key]}
                onChange={(event) => setBatting(field.key, event.target.value)}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset className="card-fieldset">
        <legend>Bowling</legend>
        <div className="card-grid">
          {MANUAL_BOWLING_FIELDS.map((field) => (
            <div className="card-field" key={field.key}>
              <label htmlFor={`${idBase}-bowl-${field.key}`}>{field.label}</label>
              <input
                id={`${idBase}-bowl-${field.key}`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={value.bowling[field.key]}
                onChange={(event) => setBowling(field.key, event.target.value)}
              />
            </div>
          ))}
        </div>
      </fieldset>
    </form>
  );
}
