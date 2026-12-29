import { expect, test, type Page } from '@playwright/test';
import { serveSheets } from './support/sheets';

async function switchSeason(page: Page, label: string) {
  await page.getByLabel('Season', { exact: true }).selectOption(label);
}

test('a match opens its detail page and flags the cross-season conflict', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/matches');
  await page.getByRole('link', { name: /Niles West/ }).click();
  await expect(page).toHaveURL(/\/matches\/2026-11-07-niles-west$/);
  await expect(page.getByRole('heading', { level: 1, name: 'v Niles West' })).toBeVisible();
  await expect(page.getByRole('complementary')).toContainText('Recorded differently in the 2025-26 season');
  await expect(page.getByText('Player figures for this match are not recorded in the source.')).toBeVisible();
  // The notes column is never shown.
  await expect(page.locator('main')).not.toContainText('Notes');
});

test('an unknown match link shows a not-found message', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/matches/2001-01-01-nobody');
  await expect(page.getByRole('heading', { name: 'Match not found' })).toBeVisible();
  await page.getByRole('link', { name: '← All matches' }).click();
  await expect(page).toHaveURL(/\/matches$/);
});

test('the result filter narrows the list and reports an empty result', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/matches');
  await expect(page.locator('.match-item-link')).toHaveCount(2);
  await page.getByRole('button', { name: /^Lost/ }).click();
  await expect(page.getByText('No matches with this result in this season.')).toBeVisible();
  await expect(page.locator('.match-item-link')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Lost/ })).toHaveAttribute('aria-pressed', 'true');
});

test('the player profile opens from the directory, closes with Escape, and returns focus', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/players');
  const card = page.locator('.player-card', { hasText: 'Zain' }).first();
  await card.click();
  await expect(page).toHaveURL(/\/players\?player=zain$/);
  const dialog = page.getByRole('dialog', { name: 'Zain' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Batting' })).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/\/players$/);
  await expect(card).toBeFocused();
});

test('a profile is full screen on a phone and a panel on desktop', async ({ page }, testInfo) => {
  await serveSheets(page);
  await page.goto('/players?player=zain');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  const viewport = page.viewportSize();
  expect(box && viewport).toBeTruthy();
  if (testInfo.project.name === 'mobile-viewport') {
    expect(box!.width).toBeGreaterThanOrEqual(viewport!.width - 1);
  } else {
    expect(box!.width).toBeLessThan(viewport!.width);
  }
});

test('a profile stays open when the season changes and reflects the new season', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/players?player=zain');
  await expect(page.getByRole('dialog')).toBeVisible();
  await switchSeason(page, '2025-26');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveURL(/\?player=zain$/);
});

test('a player without a photo shows initials instead', async ({ page }) => {
  await serveSheets(page);
  // Photo hosts are unreachable in tests, so every photo request fails and the fallback must show.
  await page.route('**/raw.githubusercontent.com/**', (route) => route.abort());
  await page.goto('/players');
  await switchSeason(page, '2025-26');
  const card = page.locator('.player-card', { hasText: 'Murtuza' });
  await expect(card.locator('.player-avatar-initials')).toHaveText('MU');
});

test('every route opens directly from its address', async ({ page }) => {
  await serveSheets(page);
  const cases: { url: string; heading: string }[] = [
    { url: '/', heading: 'Blue Demon Cricket' },
    { url: '/batting', heading: 'Batting' },
    { url: '/bowling', heading: 'Bowling' },
    { url: '/matches', heading: 'Matches' },
    { url: '/matches/2026-11-07-niles-west', heading: 'v Niles West' },
    { url: '/players', heading: 'Players' },
    { url: '/nope', heading: 'Page not found' },
  ];
  for (const { url, heading } of cases) {
    await page.goto(url);
    await expect(page.locator('main h1').first()).toContainText(heading);
  }
  await page.goto('/players?player=zain');
  await expect(page.getByRole('dialog', { name: 'Zain' })).toBeVisible();
});
