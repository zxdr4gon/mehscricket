import { expect, test, type Page } from '@playwright/test';
import { serveSheets } from './support/sheets';

const THEME_KEY = 'cricket-stats.theme';

/**
 * For every body row, checks two things:
 *  1. The sticky Player cell has a fully opaque background (alpha 1), so nothing behind it shows through.
 *  2. The element at the centre of the Player cell is that cell itself, so no scrolled cell paints over it.
 * Returns the offending rows, or an empty array when everything is correct.
 */
async function playerColumnProblems(page: Page, captionPattern: string): Promise<string[]> {
  return page.evaluate(`(() => {
    const region = [...document.querySelectorAll('[role="region"]')]
      .find((el) => new RegExp(${JSON.stringify(captionPattern)}).test(el.getAttribute('aria-label') || ''));
    if (!region) return ['table region not found'];
    const problems = [];
    const rows = [...region.querySelectorAll('tbody tr')];
    if (rows.length === 0) return ['no body rows'];
    rows.forEach((row, index) => {
      const cell = row.querySelector('td.col-sticky');
      if (!cell) { problems.push('row ' + index + ': no sticky cell'); return; }
      const bg = getComputedStyle(cell).backgroundColor;
      const alpha = bg.startsWith('rgba') ? parseFloat(bg.split(',')[3]) : 1;
      if (alpha < 1) problems.push('row ' + index + ': translucent background ' + bg);
      // Bring this row into the vertical middle of the screen (vertical only; the table's horizontal scroll is untouched).
      const before = cell.getBoundingClientRect();
      window.scrollBy(0, before.top + before.height / 2 - window.innerHeight / 2);
      const rect = cell.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (!hit || !cell.contains(hit)) problems.push('row ' + index + ': covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing'));
    });
    return problems;
  })()`) as Promise<string[]>;
}

async function scrollTableTo(page: Page, captionPattern: string, position: 'start' | 'middle' | 'end'): Promise<void> {
  await page.evaluate(`(() => {
    const region = [...document.querySelectorAll('[role="region"]')]
      .find((el) => new RegExp(${JSON.stringify(captionPattern)}).test(el.getAttribute('aria-label') || ''));
    const max = region.scrollWidth - region.clientWidth;
    region.scrollLeft = ${JSON.stringify(position)} === 'end' ? max : ${JSON.stringify(position)} === 'middle' ? max / 2 : 0;
  })()`);
  await page.waitForTimeout(100);
}

for (const [route, caption] of [
  ['/batting', 'Batting statistics'],
  ['/bowling', 'Bowling statistics'],
] as const) {
  for (const theme of ['dark', 'light'] as const) {
    test.describe(`${route} table, ${theme} theme`, () => {
      test.use({ viewport: { width: 390, height: 844 } });

      test('the sticky Player column stays opaque and on top while scrolling both ways', async ({ page }) => {
        await page.addInitScript(`localStorage.setItem(${JSON.stringify(THEME_KEY)}, ${JSON.stringify(theme)})`);
        await serveSheets(page);
        await page.goto(route);
        const region = page.getByRole('region', { name: new RegExp(caption) });
        await expect(region.locator('tbody tr').first()).toBeVisible();

        const scrollable = await page.evaluate(`(() => {
          const region = [...document.querySelectorAll('[role="region"]')]
            .find((el) => new RegExp(${JSON.stringify(caption)}).test(el.getAttribute('aria-label') || ''));
          return region.scrollWidth > region.clientWidth;
        })()`);
        expect(scrollable, 'table must be wider than the phone screen for this test to mean anything').toBe(true);

        for (const position of ['start', 'end', 'middle', 'start'] as const) {
          await scrollTableTo(page, caption, position);
          expect(await playerColumnProblems(page, caption), `after scrolling to ${position}`).toEqual([]);
        }
      });
    });
  }
}
