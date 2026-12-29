import type { SeasonDataset, SourceTexts } from '../types';

export type RefreshMode = 'initial' | 'auto' | 'manual';

/**
 * Per-season refresh state.
 * - dataset: what visitors currently see.
 * - pending: a quietly fetched update, shown on the next navigation (docs/07, "apply on next navigation").
 * - texts:   raw CSV text last fetched, used to skip re-parsing unchanged data.
 */
export interface SeasonSlice {
  dataset: SeasonDataset | null;
  pending: SeasonDataset | null;
  texts: SourceTexts | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  refreshing: boolean;
  error: string | null;
}

export const EMPTY_SLICE: SeasonSlice = {
  dataset: null,
  pending: null,
  texts: null,
  status: 'idle',
  refreshing: false,
  error: null,
};

export function sameTexts(a: SourceTexts, b: SourceTexts): boolean {
  return a.batting === b.batting && a.bowling === b.bowling && a.matches === b.matches;
}

/**
 * True when a fresh download has lost data the visitor is currently seeing,
 * which usually means a publishing problem. The last good data is kept instead.
 */
export function isSuspiciousEmpty(previous: SeasonDataset, next: SeasonDataset): boolean {
  return (
    (previous.batting.length > 0 && next.batting.length === 0) ||
    (previous.bowling.length > 0 && next.bowling.length === 0) ||
    (previous.matches.length > 0 && next.matches.length === 0)
  );
}

export function startLoading(slice: SeasonSlice): SeasonSlice {
  return {
    ...slice,
    refreshing: true,
    status: slice.dataset ? slice.status : 'loading',
  };
}

/**
 * Applies the result of a successful download.
 * `dataset` is null when the downloaded text is identical to the last download.
 */
export function applyLoaded(
  slice: SeasonSlice,
  texts: SourceTexts,
  dataset: SeasonDataset | null,
  mode: RefreshMode,
): SeasonSlice {
  if (dataset === null) {
    return { ...slice, refreshing: false, status: 'ready', error: null };
  }
  if (slice.dataset !== null && isSuspiciousEmpty(slice.dataset, dataset)) {
    // An incomplete download is rejected quietly; the last loaded figures stay on screen.
    return { ...slice, refreshing: false, status: 'ready', error: null };
  }
  const showNow = mode !== 'auto' || slice.dataset === null;
  if (showNow) {
    return {
      ...slice,
      dataset,
      pending: null,
      texts,
      refreshing: false,
      status: 'ready',
      error: null,
    };
  }
  return {
    ...slice,
    pending: dataset,
    texts,
    refreshing: false,
    status: 'ready',
    error: null,
  };
}

/** Keeps whatever data is already loaded and records a friendly message. */
export function applyFailure(slice: SeasonSlice, message: string): SeasonSlice {
  return {
    ...slice,
    refreshing: false,
    status: slice.dataset ? 'ready' : 'error',
    error: message,
  };
}

/** Moves a quietly fetched update into view. Called on navigation. */
export function promotePending(slice: SeasonSlice): SeasonSlice {
  if (slice.pending === null) return slice;
  return { ...slice, dataset: slice.pending, pending: null };
}
