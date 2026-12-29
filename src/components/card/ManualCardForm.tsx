import { useEffect, useRef } from 'react';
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

/** Entry for a player who is not in the spreadsheet. Nothing typed here is saved or shared. */
export function ManualCardForm({ value, onChange }: ManualCardFormProps) {
  const photoUrl = useRef<string | null>(null);

  // Releases the chosen photo when the form goes away.
  useEffect(() => {
    return () => {
      if (photoUrl.current) URL.revokeObjectURL(photoUrl.current);
    };
  }, []);

  function setBatting(key: ManualBattingKey, text: string) {
    onChange({ ...value, batting: { ...value.batting, [key]: text } });
  }

  function setBowling(key: ManualBowlingKey, text: string) {
    onChange({ ...value, bowling: { ...value.bowling, [key]: text } });
  }

  function choosePhoto(file: File | undefined) {
    if (photoUrl.current) URL.revokeObjectURL(photoUrl.current);
    photoUrl.current = file ? URL.createObjectURL(file) : null;
    onChange({ ...value, photoUrl: photoUrl.current });
  }

  return (
    <form className="card-form" onSubmit={(event) => event.preventDefault()}>
      <div className="card-form-row">
        <label className="card-field">
          <span>Name</span>
          <input type="text" value={value.name} onChange={(event) => onChange({ ...value, name: event.target.value })} />
        </label>
        <label className="card-field">
          <span>Photo</span>
          <input type="file" accept="image/*" onChange={(event) => choosePhoto(event.target.files?.[0])} />
        </label>
      </div>

      <fieldset className="card-fieldset">
        <legend>Batting</legend>
        <div className="card-grid">
          {MANUAL_BATTING_FIELDS.map((field) => (
            <label className="card-field" key={field.key}>
              <span>{field.label}</span>
              <input
                type="text"
                inputMode="decimal"
                value={value.batting[field.key]}
                onChange={(event) => setBatting(field.key, event.target.value)}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="card-fieldset">
        <legend>Bowling</legend>
        <div className="card-grid">
          {MANUAL_BOWLING_FIELDS.map((field) => (
            <label className="card-field" key={field.key}>
              <span>{field.label}</span>
              <input
                type="text"
                inputMode="decimal"
                value={value.bowling[field.key]}
                onChange={(event) => setBowling(field.key, event.target.value)}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="card-fieldset">
        <legend>Fielding</legend>
        <div className="card-grid">
          <label className="card-field">
            <span>Catches</span>
            <input
              type="text"
              inputMode="decimal"
              value={value.catches}
              onChange={(event) => onChange({ ...value, catches: event.target.value })}
            />
          </label>
        </div>
      </fieldset>
    </form>
  );
}
