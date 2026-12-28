/** Whole-number figure, or "-" when undefined. Never NaN. */
export function formatCount(value: number | null): string {
  return value === null || !Number.isFinite(value) ? '-' : String(Math.round(value));
}

/** Decimal figure to `digits` places (e.g. 16.83), or "-" when undefined. Never NaN. */
export function formatDecimal(value: number | null, digits = 2): string {
  return value === null || !Number.isFinite(value) ? '-' : value.toFixed(digits);
}
