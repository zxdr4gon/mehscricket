import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { serveSheets } from './support/sheets';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

async function expectPng(download: import('@playwright/test').Download) {
  const path = await download.path();
  expect(path).toBeTruthy();
  const bytes = await readFile(path!);
  expect(bytes.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
}

test('the Players page links to the player card page', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/players');
  await page.getByRole('link', { name: 'Player card' }).click();
  await expect(page).toHaveURL(/\/card$/);
  await expect(page.getByRole('heading', { name: 'Player card' })).toBeVisible();
});

test('a profile opens the card for that player', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/players');
  await page.locator('.player-card').filter({ hasText: 'Sameer' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Create card' }).click();
  await expect(page).toHaveURL(/\/card\?player=sameer$/);
  await expect(page.getByRole('img', { name: 'Player card for Sameer' })).toBeVisible();
});

test('a spreadsheet player downloads a PNG card', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/card?player=zain');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('zain-blue-demon-card.png');
  await expectPng(download);
});

test('a manually entered player downloads a PNG card, with no spreadsheet data needed', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/card?mode=manual');
  await page.getByLabel('Name').fill('Test Player');
  await page.getByLabel('Runs', { exact: true }).fill('42');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('test-player-blue-demon-card.png');
  await expectPng(download);
});

test('the card page has no horizontal scrolling on a phone', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/card?player=zain');
  await expect(page.getByRole('img', { name: 'Player card for Zain' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
