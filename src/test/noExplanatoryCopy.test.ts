import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Visitors see statistics, not explanations of them. This scan fails if explanatory copy about
 * data quality, missing values or calculations is written back into anything a visitor can see.
 * Code comments and test files are skipped. Genuine error and loading messages are not listed.
 */
// Vitest runs from the project root; import.meta.url is not a file URL under jsdom.
const SRC_DIR = join(process.cwd(), 'src');

const UI_ROOTS = ['pages', 'components'];
const UI_FILES = ['App.tsx', 'data/refresh/refreshState.ts', 'data/refresh/SeasonDataProvider.tsx'];

const FORBIDDEN: RegExp[] = [
  /recorded differently/i,
  /not calculated/i,
  /never treated as zero/i,
  /not recorded/i,
  /valid value/i,
  /incomplete/i,
  /isn't recorded/i,
  /fours plus sixes/i,
  /based on/i,
  /sum of player/i,
  /highest individual/i,
  /helpful/i,
  /choose another season/i,
  /each season shows/i,
  /statistics are taken/i,
  /appear once/i,
  /needs at least/i,
  /no players have/i,
  /as supplied/i,
  /data-quality/i,
  /discrepanc/i,
  /in the source/i,
  /not shown/i,
];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    if (!/\.tsx?$/.test(name) || /\.test\./.test(name)) return [];
    return [path];
  });
}

function isCommentLine(line: string): boolean {
  const t = line.trim();
  return t.startsWith('//') || t.startsWith('*') || t.startsWith('/*') || t.startsWith('{/*');
}

function visibleCopyFiles(): string[] {
  const roots = UI_ROOTS.flatMap((root) => walk(join(SRC_DIR, root)));
  const files = UI_FILES.map((file) => join(SRC_DIR, file));
  return [...roots, ...files];
}

describe('visible copy stays free of explanatory text', () => {
  it('no UI file contains explanatory copy about data, calculations or missing values', () => {
    const violations: string[] = [];
    for (const file of visibleCopyFiles()) {
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, index) => {
          if (isCommentLine(line)) return;
          for (const pattern of FORBIDDEN) {
            if (pattern.test(line)) {
              violations.push(`${relative(SRC_DIR, file)}:${index + 1} matches ${pattern}: ${line.trim()}`);
            }
          }
        });
    }
    expect(violations).toEqual([]);
  });
});
