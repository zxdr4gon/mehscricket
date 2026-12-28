/** Calculated (not spreadsheet) figure: fixed decimals, or "-" when undefined. Never NaN. */
export function formatCalculated(value: number | null, decimals: number): string {
  return value === null || !Number.isFinite(value) ? '-' : value.toFixed(decimals);
}

/** Whole-number figure, or "-" when undefined. */
export function formatCount(value: number | null): string {
  return value === null || !Number.isFinite(value) ? '-' : String(Math.round(value));
}
