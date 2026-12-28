/** Whole-number figure, or "-" when undefined. Never NaN. */
export function formatCount(value: number | null): string {
  return value === null || !Number.isFinite(value) ? '-' : String(Math.round(value));
}
