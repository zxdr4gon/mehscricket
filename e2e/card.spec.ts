import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { serveSheets } from './support/sheets';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PORTRAIT = new URL('./fixtures/test-portrait.png', import.meta.url).pathname;

/** Reads the size from a PNG's header and checks the signature. */
async function pngSize(download: import('@playwright/test').Download): Promise<{ width: number; height: number }> {
  const bytes = await readFile((await download.path())!);
  expect(bytes.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  expect(overflow).toBeLessThanOrEqual(0);
}

/** Pixel colour at a point on the card canvas. Reading it fails if the canvas is tainted. */
async function pixelAt(page: Page, x: number, y: number): Promise<number[]> {
  const script = `(() => {
    const canvas = document.querySelector('canvas.card-canvas');
    return Array.from(canvas.getContext('2d').getImageData(${Math.round(x)}, ${Math.round(y)}, 1, 1).data);
  })()`;
  return page.evaluate(script);
}

const isMagenta = (rgba: number[]) => rgba[0] > 230 && rgba[1] < 30 && rgba[2] > 230;

/** Serves the test portrait for every photo host, with CORS so the canvas can use it. */
async function servePhotos(page: Page) {
  await page.route(/github(usercontent)?\.com\//, (route) =>
    route.fulfill({ path: PORTRAIT, contentType: 'image/png', headers: { 'Access-Control-Allow-Origin': '*' } }),
  );
}

test('the Players page links to the player card page', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/players');
  await page.getByRole('link', { name: 'Player card' }).click();
  await expect(page).toHaveURL(/\/card/);
  await expect(page.getByRole('heading', { name: 'Player card' })).toBeVisible();
});

test('a profile opens the card for that player and exports a 720 × 1000 PNG', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/players');
  await page.locator('.player-card').filter({ hasText: 'Sameer' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Create card' }).click();
  await expect(page).toHaveURL(/\/card\?player=sameer/);
  await expect(page.getByRole('img', { name: 'Player card for Sameer' })).toBeVisible();
  await expectNoSidewaysScroll(page);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('sameer-blue-demon-card.png');
  expect(await pngSize(download)).toEqual({ width: 720, height: 1000 });
});

test('the card type selector changes the card type in the address and keeps the card', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/card?player=zain');
  await expect(page.getByRole('img', { name: 'Player card for Zain' })).toBeVisible();
  await page.getByRole('button', { name: 'Bowler' }).click();
  await expect(page).toHaveURL(/type=bowler/);
  await expect(page.getByRole('button', { name: 'Bowler' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('img', { name: 'Player card for Zain' })).toBeVisible();
});

test('a real player photo is drawn on the card, and the card still exports', async ({ page }) => {
  await serveSheets(page);
  await servePhotos(page);
  await page.goto('/players');
  await page.getByLabel('Season', { exact: true }).selectOption('2025-26');
  await page.goto('/card?player=zain');
  await expect(page.getByRole('img', { name: 'Player card for Zain' })).toBeVisible();
  await expect.poll(async () => isMagenta(await pixelAt(page, 400, 260))).toBe(true);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  expect(await pngSize(await downloadPromise)).toEqual({ width: 720, height: 1000 });
});

test('if the photo cannot load, the card shows initials and still exports', async ({ page }) => {
  await serveSheets(page);
  await page.route(/github(usercontent)?\.com\//, (route) => route.abort());
  await page.goto('/players');
  await page.getByLabel('Season', { exact: true }).selectOption('2025-26');
  await page.goto('/card?player=zain');
  await expect(page.getByRole('img', { name: 'Player card for Zain' })).toBeVisible();
  await page.waitForTimeout(300);
  expect(isMagenta(await pixelAt(page, 400, 260))).toBe(false);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  expect(await pngSize(await downloadPromise)).toEqual({ width: 720, height: 1000 });
});

test('a manually entered card can be exported', async ({ page }) => {
  await page.goto('/card?mode=manual');
  await page.getByLabel('Name').fill('Test Player');
  await page.getByLabel('Runs', { exact: true }).first().fill('35');
  await page.getByLabel('Innings').fill('2');
  await page.getByLabel('Wickets').fill('1');
  await page.getByLabel('Overs').fill('4.2');
  await expect(page.getByRole('img', { name: 'Player card for Test Player' })).toBeVisible();
  await expectNoSidewaysScroll(page);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('test-player-blue-demon-card.png');
  expect(await pngSize(download)).toEqual({ width: 720, height: 1000 });
});

test('an uploaded photo on a manual card is drawn and exports', async ({ page }) => {
  await page.goto('/card?mode=manual');
  await page.getByLabel('Name').fill('Upload Test');
  await page.getByLabel('Photo (optional)').setInputFiles(PORTRAIT);
  await expect.poll(async () => isMagenta(await pixelAt(page, 400, 260))).toBe(true);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PNG' }).click();
  expect(await pngSize(await downloadPromise)).toEqual({ width: 720, height: 1000 });
});

test('the card page does not scroll sideways at this viewport', async ({ page }) => {
  await serveSheets(page);
  await page.goto('/card?player=zain');
  await expect(page.getByRole('img', { name: 'Player card for Zain' })).toBeVisible();
  await expectNoSidewaysScroll(page);
});
