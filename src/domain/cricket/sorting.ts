/** A sortable value. `null` means missing (blank, "-" or invalid). */
export type SortValue = number | string | null;

export type SortDirection = 'asc' | 'desc';

/**
 * Compares two values for a table sort. Missing values always sort last, in both directions,
 * so a blank or "-" never jumps to the top (docs/06).
 */
export function compareSortValues(a: SortValue, b: SortValue, direction: SortDirection): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  let result: number;
  if (typeof a === 'number' && typeof b === 'number') {
    result = a - b;
  } else {
    result = String(a).localeCompare(String(b), undefined, { sensitivity: 'base' });
  }
  return direction === 'asc' ? result : -result;
}
