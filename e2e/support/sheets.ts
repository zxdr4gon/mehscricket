import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

/**
 * Serves the six published Google Sheets CSV requests with the real fixture files
 * (src/data/fixtures/real), so browser tests never depend on the network.
 */

export const FILES_BY_GID: Record<string, string> = {
  '960895682': 'batting-2026-27.csv',
  '1022493287': 'bowling-2026-27.csv',
  '1521760675': 'matches-2026-27.csv',
  '1041989768': 'batting-2025-26.csv',
  '1051296080': 'bowling-2025-26.csv',
  '226347194': 'matches-2025-26.csv',
};
/** Line number of each sheet's header row (rows before it are kept when emptying a sheet). */
export const HEADER_LINES: Record<string, number> = {
  'batting-2026-27.csv': 3,
  'bowling-2026-27.csv': 2,
  'matches-2026-27.csv': 2,
};

export type Mode = 'normal' | 'changed' | 'empty' | 'fail';

export interface Harness {
  mode: Mode;
  counts: Record<string, number>;
}

export async function serveSheets(page: Page): Promise<Harness> {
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
      let body = readFileSync(new URL(`../../src/data/fixtures/real/${file}`, import.meta.url), 'utf8');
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

