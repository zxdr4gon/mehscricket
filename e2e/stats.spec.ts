import { expect, test, type Locator, type Page } from '@playwright/test';
import { serveSheets } from './support/sheets';

function tile(page: Page, label: string): Locator {
  return page.locator('.stat-tile', { hasText: label });
}

function table(page: Page, caption: RegExp): Locator {
  return page.getByRole('region', { name: caption }).locator('table');
}

/** Visible text of one column in the table, top to bottom. */
async function column(page: Page, caption: RegExp, header: string): Promise<string[]> {
  const t = table(page, caption);
  const index = await t.locator('thead th').evaluateAll(
    (ths, name) => ths.findIndex((th) => (th.textContent ?? '').replace(/[▲▼]/g, '').trim().startsWith(name)),
    header,
  );
  return t.locator('tbody tr').evaluateAll(
    (rows, i) => rows.map((row) => (row.querySelectorAll('td')[i]?.textContent ?? '').trim()),
    index,
  );
}

test('batting page shows the 2026-27 overview, leaderboards and charts', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/batting');
  await expect(page.getByRole('heading', { level: 1, name: 'Batting' })).toBeVisible();
  await expect(tile(page, 'Total runs')).toContainText('180');
  await expect(tile(page, 'Highest score')).toContainText('35');
  await expect(page.locator('.stat-tile', { hasText: 'Batting average' })).toHaveCount(0);
  await expect(page.locator('.stat-tile', { hasText: 'Strike rate' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Most runs' }).locator('..')).toContainText('Zain');
  await expect(page.getByRole('img', { name: /Runs versus strike rate/ }).locator('svg').first()).toBeVisible();
  await expect(page.getByRole('img', { name: /Runs distribution/ }).locator('svg').first()).toBeVisible();
});

test('bowling page shows the 2026-27 overview and most wickets', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/bowling');
  await expect(page.getByRole('heading', { level: 1, name: 'Bowling' })).toBeVisible();
  await expect(tile(page, 'Total wickets')).toContainText('18');
  await expect(tile(page, 'Team bowling average')).toContainText('8.72');
  await expect(tile(page, 'Team economy')).toContainText('6.83');
  await expect(tile(page, 'Team bowling strike rate')).toContainText('7.67');
  await expect(page.getByRole('heading', { name: 'Most wickets' }).locator('..')).toContainText('Zain');
  await expect(page.getByRole('img', { name: /Wickets versus economy/ }).locator('svg').first()).toBeVisible();
});

test('switching season updates the statistics pages and the choice persists', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/batting');
  await expect(tile(page, 'Total runs')).toContainText('180');
  await page.getByLabel('Season', { exact: true }).selectOption('2025-26');
  await expect(tile(page, 'Total runs')).toContainText('257');
  await expect(page.locator('.page-meta', { hasText: 'Season 2025-26' })).toBeVisible();

  await page.getByRole('link', { name: 'Bowling' }).click();
  await expect(tile(page, 'Total wickets')).toContainText('30');
  await expect(tile(page, 'Team economy')).toContainText('-');
  await expect(page.getByLabel('Season', { exact: true })).toHaveValue('2025-26');
});

test('clicking a column heading sorts, and clicking it again reverses', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/batting');
  const caption = /Batting statistics, season 2026-27/;
  await expect(table(page, caption).locator('tbody tr').first()).toContainText('Zain');
  await expect(await column(page, caption, 'Runs')).toEqual(['67', '45', '34', '34']);

  await table(page, caption).getByRole('button', { name: /^Runs/ }).click();
  expect(await column(page, caption, 'Runs')).toEqual(['34', '34', '45', '67']);
  await expect(table(page, caption).locator('thead th', { hasText: 'Runs' })).toHaveAttribute('aria-sort', 'ascending');
});

test('blank values stay at the bottom in both sort directions (2025-26 fours)', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/batting');
  await page.getByLabel('Season', { exact: true }).selectOption('2025-26');
  const caption = /Batting statistics, season 2025-26/;
  await expect(table(page, caption).locator('tbody tr')).toHaveCount(13);

  await table(page, caption).getByRole('button', { name: /^4s/ }).click();
  const desc = await column(page, caption, '4s');
  expect(desc.slice(0, 4)).toEqual(['3', '2', '2', '1']);
  expect(desc.slice(4).every((v) => v === '-')).toBe(true);

  await table(page, caption).getByRole('button', { name: /^4s/ }).click();
  const asc = await column(page, caption, '4s');
  expect(asc.slice(0, 4)).toEqual(['1', '2', '2', '3']);
  expect(asc.slice(4).every((v) => v === '-')).toBe(true);
});

test('a column can be sorted from the keyboard', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/batting');
  const caption = /Batting statistics, season 2026-27/;
  const button = table(page, caption).getByRole('button', { name: /^Runs/ });
  await button.focus();
  await page.keyboard.press('Enter');
  expect(await column(page, caption, 'Runs')).toEqual(['34', '34', '45', '67']);
});

test('the statistics table scrolls inside its own box, not the whole page, on a phone', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/batting');
  await expect(table(page, /Batting statistics/)).toBeVisible();
  const pageWidth = Number(await page.evaluate('document.documentElement.scrollWidth - window.innerWidth'));
  expect(pageWidth).toBeLessThanOrEqual(1);
});

test('a failed first load shows a friendly message and a retry that recovers', async ({ page }) => {
  const harness = await serveSheets(page);
  harness.mode = 'fail';
  await page.goto('/batting');
  await expect(page.locator('main').getByRole('alert')).toContainText("The statistics couldn't be loaded");
  harness.mode = 'normal';
  await page.locator('main').getByRole('button', { name: 'Try again' }).click();
  await expect(tile(page, 'Total runs')).toContainText('180');
});

test('the statistics pages still draw charts in the light theme', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/batting');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('img', { name: /Runs distribution/ }).locator('svg').first()).toBeVisible();
});
