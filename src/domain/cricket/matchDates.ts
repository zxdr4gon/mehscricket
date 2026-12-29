/** Short day and month for match lists. Unrecorded or invalid dates show "-". */
export function formatMatchDate(date: string | null): { day: string; month: string } {
  if (!date) return { day: '-', month: '' };
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return { day: '-', month: '' };
  return {
    day: String(parsed.getUTCDate()),
    month: parsed.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
  };
}

/** Full date for the match detail page, e.g. "23 March 2026". */
export function formatLongDate(date: string | null): string {
  if (!date) return 'Date not recorded';
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return 'Date not recorded';
  return parsed.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
