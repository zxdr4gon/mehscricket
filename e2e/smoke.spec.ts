import { TEAM } from '../src/config/team';
import { expect, test } from '@playwright/test';

test('home page loads with the dark theme', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: TEAM.name })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('navigation works and the theme choice survives a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Players' }).click();
  await expect(page).toHaveURL(/\/players$/);
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('heading', { level: 1, name: 'Players' })).toBeVisible();
});

test('a direct link to a page opens that page', async ({ page }) => {
  await page.goto('/matches');
  await expect(page.getByRole('heading', { level: 1, name: 'Matches' })).toBeVisible();
});
