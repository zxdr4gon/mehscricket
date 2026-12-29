import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SEASONS, type SeasonConfig } from '../../config/seasons';
import { usePreferences } from '../../app/usePreferences';
import { parseSeasonDataset } from '../parsing/parseSeason';
import { loadSeasonTexts } from './fetchSeason';
import {
  EMPTY_SLICE,
  applyFailure,
  applyLoaded,
  promotePending,
  sameTexts,
  startLoading,
  type RefreshMode,
  type SeasonSlice,
} from './refreshState';
import { SeasonDataContext, type SeasonDataValue } from './seasonDataContext';

/** Quiet background refresh interval while the app is active (docs/07). */
export const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

const FAILURE_WITH_DATA = "We couldn't update the figures just now. Showing the last loaded figures.";
const FAILURE_NO_DATA = "The statistics couldn't be loaded. Check your connection and try again.";

function friendlyMessage(error: unknown, hasData: boolean): string {
  // Technical details go to the developer console only, never to visitors.
  if (import.meta.env.DEV && import.meta.env.MODE !== 'test') console.warn('[season data]', error);
  return hasData ? FAILURE_WITH_DATA : FAILURE_NO_DATA;
}

interface SeasonDataProviderProps {
  /** Current route. Quietly fetched updates are shown when the visitor navigates. */
  path: string;
  children: ReactNode;
}

export function SeasonDataProvider({ path, children }: SeasonDataProviderProps) {
  const { season } = usePreferences();
  const [slices, setSlices] = useState<Record<string, SeasonSlice>>({});
  const slicesRef = useRef(slices);
  const inFlight = useRef(new Set<string>());

  useEffect(() => {
    slicesRef.current = slices;
  }, [slices]);

  const updateSlice = useCallback((seasonId: string, change: (slice: SeasonSlice) => SeasonSlice) => {
    setSlices((previous) => ({
      ...previous,
      [seasonId]: change(previous[seasonId] ?? EMPTY_SLICE),
    }));
  }, []);

  const load = useCallback(
    async (config: SeasonConfig, mode: RefreshMode) => {
      if (inFlight.current.has(config.id)) return;
      inFlight.current.add(config.id);
      updateSlice(config.id, startLoading);
      try {
        const texts = await loadSeasonTexts(config.sources);
        const now = new Date().toISOString();
        const current = slicesRef.current[config.id] ?? EMPTY_SLICE;
        const unchanged = current.texts !== null && sameTexts(current.texts, texts);
        const dataset = unchanged ? null : parseSeasonDataset(config.id, texts, now);
        updateSlice(config.id, (slice) => applyLoaded(slice, texts, dataset, mode));
      } catch (error) {
        updateSlice(config.id, (slice) =>
          applyFailure(slice, friendlyMessage(error, slice.dataset !== null)),
        );
      } finally {
        inFlight.current.delete(config.id);
      }
    },
    [updateSlice],
  );

  // Load the selected season the first time it is needed.
  useEffect(() => {
    if (!slicesRef.current[season.id]?.dataset) {
      void load(season, 'initial');
    }
  }, [season, load]);

  // Apply quietly fetched updates on navigation (and season switches).
  useEffect(() => {
    updateSlice(season.id, promotePending);
  }, [path, season.id, updateSlice]);

  // Quiet refresh every five minutes while the page is visible.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void load(season, 'auto');
      }
    }, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [season, load]);

  const refresh = useCallback(() => {
    void load(season, 'manual');
  }, [season, load]);

  const requestSeason = useCallback(
    (seasonId: string) => {
      const config = SEASONS.find((s) => s.id === seasonId);
      const slice = slicesRef.current[seasonId];
      if (config && !slice?.dataset && !inFlight.current.has(seasonId)) {
        void load(config, 'initial');
      }
    },
    [load],
  );

  const datasetFor = useCallback(
    (seasonId: string) => slicesRef.current[seasonId]?.dataset ?? null,
    // Re-derive when any slice changes so callers see freshly loaded seasons.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [slices],
  );

  const slice = slices[season.id] ?? EMPTY_SLICE;

  const value = useMemo<SeasonDataValue>(
    () => ({
      dataset: slice.dataset,
      status: slice.status,
      lastUpdated: slice.dataset?.loadedAt ?? null,
      refreshing: slice.refreshing,
      error: slice.error,
      refresh,
      datasetFor,
      requestSeason,
    }),
    [slice.dataset, slice.status, slice.refreshing, slice.error, refresh, datasetFor, requestSeason],
  );

  return <SeasonDataContext.Provider value={value}>{children}</SeasonDataContext.Provider>;
}
