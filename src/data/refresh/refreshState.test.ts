import { describe, expect, it } from 'vitest';
import { syntheticTexts } from '../../test/csvBuilders';
import { parseSeasonDataset } from '../parsing/parseSeason';
import type { SourceTexts } from '../types';
import {
  EMPTY_SLICE,
  applyFailure,
  applyLoaded,
  promotePending,
  sameTexts,
  startLoading,
  type SeasonSlice,
} from './refreshState';

const T1 = '2026-12-27T21:40:00.000Z';
const T2 = '2026-12-27T21:45:00.000Z';

function loaded(texts: SourceTexts, at: string) {
  return parseSeasonDataset('2026-27', texts, at);
}

/** Correct headers but no data rows: a publishing problem, not a format change. */
function emptyTexts(): SourceTexts {
  const base = syntheticTexts();
  // Keep only the rows above the first data row (batting data starts at row 5, the others at row 4).
  const above = (text: string, lines: number) => text.split('\n').slice(0, lines).join('\n');
  return {
    batting: above(base.batting, 4),
    bowling: above(base.bowling, 3),
    matches: above(base.matches, 3),
  };
}

function withDataSlice(): SeasonSlice {
  const texts = syntheticTexts();
  return applyLoaded(EMPTY_SLICE, texts, loaded(texts, T1), 'initial');
}

describe('applying a successful load', () => {
  it('shows the first load immediately', () => {
    const texts = syntheticTexts();
    const slice = applyLoaded(EMPTY_SLICE, texts, loaded(texts, T1), 'initial');
    expect(slice.dataset?.loadedAt).toBe(T1);
    expect(slice.pending).toBeNull();
    expect(slice.status).toBe('ready');
  });

  it('holds a quiet automatic update until navigation', () => {
    const slice = withDataSlice();
    const changed = { ...syntheticTexts(), matches: syntheticTexts().matches + '\n' };
    const next = applyLoaded(slice, changed, loaded(changed, T2), 'auto');
    expect(next.dataset?.loadedAt).toBe(T1);
    expect(next.pending?.loadedAt).toBe(T2);

    const shown = promotePending(next);
    expect(shown.dataset?.loadedAt).toBe(T2);
    expect(shown.pending).toBeNull();
  });

  it('shows a manual refresh immediately', () => {
    const slice = withDataSlice();
    const changed = { ...syntheticTexts(), matches: syntheticTexts().matches + '\n' };
    const next = applyLoaded(slice, changed, loaded(changed, T2), 'manual');
    expect(next.dataset?.loadedAt).toBe(T2);
    expect(next.pending).toBeNull();
  });

  it('does nothing visible when the downloaded text is unchanged', () => {
    const slice = withDataSlice();
    const same = syntheticTexts();
    expect(sameTexts(same, slice.texts!)).toBe(true);
    const next = applyLoaded(slice, same, null, 'auto');
    expect(next.dataset).toBe(slice.dataset);
    expect(next.pending).toBeNull();
    expect(next.status).toBe('ready');
  });

  it('keeps the last good data when a refresh comes back empty', () => {
    const slice = withDataSlice();
    const empty = emptyTexts();
    const next = applyLoaded(slice, empty, loaded(empty, T2), 'manual');
    expect(next.dataset?.loadedAt).toBe(T1);
    expect(next.error).toBeNull();
    expect(next.status).toBe('ready');
  });
});

describe('failed refreshes', () => {
  it('keeps the displayed data and shows a friendly message', () => {
    const slice = withDataSlice();
    const next = applyFailure(slice, 'We could not update.');
    expect(next.dataset).toBe(slice.dataset);
    expect(next.status).toBe('ready');
    expect(next.error).toBe('We could not update.');
    expect(next.refreshing).toBe(false);
  });

  it('reports an error state only when nothing has ever loaded', () => {
    const next = applyFailure(EMPTY_SLICE, 'Could not load.');
    expect(next.status).toBe('error');
    expect(next.dataset).toBeNull();
  });

  it('clears the error after a later successful refresh', () => {
    const failed = applyFailure(withDataSlice(), 'Oops');
    const texts = syntheticTexts();
    const recovered = applyLoaded(failed, { ...texts, bowling: texts.bowling + '\n' }, loaded(texts, T2), 'manual');
    expect(recovered.error).toBeNull();
  });
});

describe('loading state', () => {
  it('marks a refresh in progress without hiding existing data', () => {
    const slice = withDataSlice();
    const loading = startLoading(slice);
    expect(loading.refreshing).toBe(true);
    expect(loading.status).toBe('ready');
    expect(loading.dataset).toBe(slice.dataset);
  });

  it('shows the loading state for a season with no data yet', () => {
    expect(startLoading(EMPTY_SLICE).status).toBe('loading');
  });
});
