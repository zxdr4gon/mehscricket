import { expect, test } from '@playwright/test';

/** Width and height from a PNG's IHDR chunk. */
function pngSize(body: Buffer): { width: number; height: number } {
  return { width: body.readUInt32BE(16), height: body.readUInt32BE(20) };
}

test('the manifest asks for standalone display with the right name, colours and icons', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBe('/manifest.webmanifest');
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  expect(manifest.name).toBe('Blue Demon Cricket');
  expect(manifest.short_name).toBe('Blue Demon');
  expect(manifest.display).toBe('standalone');
  expect(manifest.start_url).toBe('/');
  expect(manifest.scope).toBe('/');
  expect(manifest.background_color).toBe('#050f1e');
  expect(manifest.theme_color).toBe('#050f1e');
  const purposes = manifest.icons.map((i: { sizes: string; purpose: string }) => `${i.sizes}:${i.purpose}`);
  expect(purposes).toEqual(expect.arrayContaining(['192x192:any', '512x512:any', '512x512:maskable']));
});

test('every manifest icon is a real PNG of the size it declares', async ({ request }) => {
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  for (const icon of manifest.icons) {
    const response = await request.get(icon.src);
    expect(response.status(), icon.src).toBe(200);
    expect(response.headers()['content-type'], icon.src).toContain('image/png');
    const size = pngSize(await response.body());
    expect(`${size.width}x${size.height}`, icon.src).toBe(icon.sizes);
  }
});

test('a minimal service worker is registered and active, and it caches nothing', async ({ page }) => {
  await page.goto('/');
  const state = await page.evaluate(`(async () => {
    const registration = await navigator.serviceWorker.ready;
    const cacheNames = await caches.keys();
    return { scope: registration.scope, active: !!registration.active, cacheNames };
  })()`) as { scope: string; active: boolean; cacheNames: string[] };
  expect(state.scope).toMatch(/\/$/);
  expect(state.active).toBe(true);
  expect(state.cacheNames).toEqual([]);
});
