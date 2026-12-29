import { expect, test, type Page } from '@playwright/test';
import { serveSheets } from './support/sheets';

async function switchSeason(page: Page, label: string) {
  await page.getByLabel('Season', { exact: true }).selectOption(label);
}

test('the Players page links to comparison, and two players can be compared', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/players');
  await page.getByRole('link', { name: 'Compare players' }).click();
  await expect(page).toHaveURL(/\/compare$/);
  await page.getByLabel('Player one').selectOption('zain');
  await page.getByLabel('Player two').selectOption('zaiduddin');
  await expect(page).toHaveURL(/\/compare\?a=zain&b=zaiduddin$/);
  await expect(page.getByRole('heading', { name: 'Batting' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Fielding' })).toBeVisible();
  // The favourable indicator is present, and there is no overall winner text.
  await expect(page.getByRole('img', { name: 'Better value' }).first()).toBeVisible();
  await expect(page.locator('main')).not.toContainText('winner');
});

test('a profile opens the comparison with that player selected', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/players');
  await page.locator('.player-card').filter({ hasText: 'Sameer' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Compare' }).click();
  await expect(page).toHaveURL(/\/compare\?a=sameer$/);
  await expect(page.getByLabel('Player one')).toHaveValue('sameer');
});

test('the same player cannot be chosen in both slots', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/compare?a=zain');
  await expect(page.getByLabel('Player two').locator('option[value="zain"]')).toHaveCount(0);
});

test('swap and clear update the comparison', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/compare?a=zain&b=sameer');
  await page.getByRole('button', { name: 'Swap' }).click();
  await expect(page).toHaveURL(/\/compare\?a=sameer&b=zain$/);
  await page.getByLabel('Player one').locator('xpath=ancestor::div[contains(@class,"compare-slot")]').getByRole('button', { name: 'Clear' }).click();
  await expect(page).toHaveURL(/\/compare\?b=zain$/);
  await expect(page.getByRole('heading', { name: 'Batting' })).toBeVisible();
});

test('switching season clears a player who is not in the new season', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/compare');
  await switchSeason(page, '2025-26');
  await page.goto('/compare?a=murtuza&b=zain');
  await switchSeason(page, '2026-27');
  await expect(page).toHaveURL(/\/compare\?b=zain$/);
  await expect(page.getByLabel('Player one')).toHaveValue('');
  await expect(page.getByLabel('Player two')).toHaveValue('zain');
});

test('a player with a bowling row of dashes is shown without a bowling section', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/compare');
  await switchSeason(page, '2025-26');
  await page.getByLabel('Player one').selectOption('kris');
  await page.getByLabel('Player two').selectOption('eshan');
  await expect(page).toHaveURL(/\/compare\?a=kris&b=eshan$/);
  await expect(page.getByRole('heading', { name: 'Bowling' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Batting' })).toBeVisible();
});

test('the comparison page has no horizontal scrolling', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/compare?a=zain&b=zaiduddin');
  await expect(page.getByRole('heading', { name: 'Fielding' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
