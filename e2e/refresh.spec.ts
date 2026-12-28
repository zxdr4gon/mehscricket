import { expect, test } from '@playwright/test';
import { serveSheets } from './support/sheets';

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
  await expect(page.locator('main').getByRole('alert')).toContainText(NO_DATA_MESSAGE);
  await expect(page.getByText('Statistics unavailable')).toBeVisible();
  harness.mode = 'normal';
  await page.getByRole('button', { name: 'Refresh data' }).click();
  await expect(page.getByText(/Last updated/)).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});
