import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

/**
 * Browser tests for refresh behaviour. The six Google Sheets requests are intercepted and answered
 * with the real fixture CSVs (src/data/fixtures/real), so the tests never depend on the network.
 * The Playwright clock is used to move past the five-minute refresh interval.
 */

const FILES_BY_GID: Record<string, string> = {
  '960895682': 'batting-2026-27.csv',
  '1022493287': 'bowling-2026-27.csv',
  '1521760675': 'matches-2026-27.csv',
  '1041989768': 'batting-2025-26.csv',
  '1051296080': 'bowling-2025-26.csv',
  '226347194': 'matches-2025-26.csv',
};
/** Line number of each sheet's header row (rows before it are kept when emptying a sheet). */
const HEADER_LINES: Record<string, number> = {
  'batting-2026-27.csv': 3,
  'bowling-2026-27.csv': 2,
  'matches-2026-27.csv': 2,
};

type Mode = 'normal' | 'changed' | 'empty' | 'fail';

interface Harness {
  mode: Mode;
  counts: Record<string, number>;
}

async function serveSheets(page: Page): Promise<Harness> {
  const harness: Harness = { mode: 'normal', counts: {} };
  await page.route(
    (url) => url.hostname === 'docs.google.com' && url.searchParams.has('output'),
    async (route) => {
      const url = new URL(route.request().url());
      const file = FILES_BY_GID[url.searchParams.get('gid') ?? ''];
      if (!file) return route.fulfill({ status: 404, body: 'unknown sheet' });
      harness.counts[file] = (harness.counts[file] ?? 0) + 1;
      const headers = { 'access-control-allow-origin': '*', 'content-type': 'text/csv' };
      if (harness.mode === 'fail') {
        return route.fulfill({ status: 500, headers, body: 'server error' });
      }
      let body = readFileSync(new URL(`../src/data/fixtures/real/${file}`, import.meta.url), 'utf8');
      if (harness.mode === 'empty') {
        body = body.split(/\r?\n/).slice(0, HEADER_LINES[file]).join('\n');
      }
      if (harness.mode === 'changed' && file === 'batting-2026-27.csv') {
        body = body.replace('Zain', 'Zayn');
      }
      return route.fulfill({ status: 200, headers, body });
    },
  );
  return harness;
}

const WITH_DATA_MESSAGE = "We couldn't update the figures just now. Showing the last loaded figures.";
const INCOMPLETE_MESSAGE = 'The new figures were incomplete, so the last loaded figures are still shown.';
const NO_DATA_MESSAGE ="The statistics couldn't be loaded. Check your connection and try again.";

test('initial load shows the last-updated time from the real sheets', async ({ page }) => {
  const harness = await serveSheets(page);
  await page.clock.install({ time: new Date('2026-12-27T10:00:00') });
  await page.goto('/');
  await expect(page.getByText(/Last updated .*10:00/)).toBeVisible();
  expect(harness.counts['batting-2026-27.csv']).toBe(1);
  expect(harness.counts['bowling-2026-27.csv']).toBe(1);
  expect(harness.counts['matches-2026-27.csv']).toBe(1);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('manual refresh fetches immediately without waiting for the timer', async ({ page }) => {
  const harness = await serveSheets(page);
  await page.goto('/');
  await expect(page.getByText(/Last updated/)).toBeVisible();
  await page.getByRole('button', { name: 'Refresh data' }).click();
  await expect.poll(() => harness.counts['batting-2026-27.csv']).toBe(2);
  await expect.poll(() => harness.counts['bowling-2026-27.csv']).toBe(2);
  await expect.poll(() => harness.counts['matches-2026-27.csv']).toBe(2);
  await expect(page.getByRole('button', { name: 'Refresh data' })).toBeEnabled();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('five-minute refresh fetches, and unchanged data leaves the display alone', async ({ page }) => {
  const harness = await serveSheets(page);
  await page.clock.install({ time: new Date('2026-12-27T10:00:00') });
  await page.goto('/');
  await expect(page.getByText(/Last updated .*10:00/)).toBeVisible();
  await page.clock.fastForward('05:00');
  await expect.poll(() => harness.counts['batting-2026-27.csv']).toBe(2);
  await expect.poll(() => harness.counts['matches-2026-27.csv']).toBe(2);
  // Same content: no new "last updated" time, even after navigating.
  await page.getByRole('link', { name: 'Players' }).click();
  await expect(page.getByText(/Last updated .*10:00/)).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('changed data from the timer is applied quietly on navigation, not while on the page', async ({ page }) => {
  const harness = await serveSheets(page);
  await page.clock.install({ time: new Date('2026-12-27T10:00:00') });
  await page.goto('/');
  await expect(page.getByText(/Last updated .*10:00/)).toBeVisible();
  harness.mode = 'changed';
  await page.clock.fastForward('05:00');
  await expect.poll(() => harness.counts['batting-2026-27.csv']).toBe(2);
  // Still on the same page: the display keeps the figures already shown.
  await expect(page.getByText(/Last updated .*10:00/)).toBeVisible();
  await page.getByRole('link', { name: 'Batting' }).click();
  await expect(page.getByText(/Last updated .*10:05/)).toBeVisible();
});

test('a failed timer refresh keeps the last loaded data and says so', async ({ page }) => {
  const harness = await serveSheets(page);
  await page.clock.install({ time: new Date('2026-12-27T10:00:00') });
  await page.goto('/');
  await expect(page.getByText(/Last updated .*10:00/)).toBeVisible();
  harness.mode = 'fail';
  await page.clock.fastForward('05:00');
  await expect(page.getByRole('alert')).toHaveText(WITH_DATA_MESSAGE);
  await expect(page.getByText(/Last updated .*10:00/)).toBeVisible();
  await expect(page.getByText('Statistics unavailable')).toHaveCount(0);
});

test('an empty timer refresh is rejected and the last loaded data is kept', async ({ page }) => {
  const harness = await serveSheets(page);
  await page.clock.install({ time: new Date('2026-12-27T10:00:00') });
  await page.goto('/');
  await expect(page.getByText(/Last updated .*10:00/)).toBeVisible();
  harness.mode = 'empty';
  await page.clock.fastForward('05:00');
  await expect(page.getByRole('alert')).toHaveText(INCOMPLETE_MESSAGE);
  await expect(page.getByText(/Last updated .*10:00/)).toBeVisible();
});

test('a manual refresh that fails keeps the last loaded data', async ({ page }) => {
  const harness = await serveSheets(page);
  await page.goto('/');
  await expect(page.getByText(/Last updated/)).toBeVisible();
  const before = await page.getByText(/Last updated/).textContent();
  harness.mode = 'fail';
  await page.getByRole('button', { name: 'Refresh data' }).click();
  await expect(page.getByRole('alert')).toHaveText(WITH_DATA_MESSAGE);
  await expect(page.getByText(/Last updated/)).toHaveText(before ?? '');
});

test('if the first load fails, the page says so and offers a retry', async ({ page }) => {
  const harness = await serveSheets(page);
  harness.mode = 'fail';
  await page.goto('/');
  await expect(page.getByRole('alert')).toHaveText(NO_DATA_MESSAGE);
  await expect(page.getByText('Statistics unavailable')).toBeVisible();
  harness.mode = 'normal';
  await page.getByRole('button', { name: 'Refresh data' }).click();
  await expect(page.getByText(/Last updated/)).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});
