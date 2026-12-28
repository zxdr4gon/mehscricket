import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SEASONS } from '../config/seasons';
import {
  SEASON_STORAGE_KEY,
  THEME_STORAGE_KEY,
  parseSeason,
  parseTheme,
  type Theme,
} from './preferences';
import { PreferencesContext, type PreferencesValue } from './preferencesContext';
import { readStorage, writeStorage } from './storage';

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => parseTheme(readStorage(THEME_STORAGE_KEY)));
  const [seasonId, setSeasonId] = useState<string>(() =>
    parseSeason(readStorage(SEASON_STORAGE_KEY)),
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    writeStorage(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    writeStorage(SEASON_STORAGE_KEY, seasonId);
  }, [seasonId]);

  const setTheme = useCallback((next: Theme) => setThemeState(next), []);
  const toggleTheme = useCallback(
    () => setThemeState((current) => (current === 'dark' ? 'light' : 'dark')),
    [],
  );
  const changeSeason = useCallback((id: string) => setSeasonId(parseSeason(id)), []);

  const season = SEASONS.find((s) => s.id === seasonId) ?? SEASONS[0];

  const value = useMemo<PreferencesValue>(
    () => ({ theme, setTheme, toggleTheme, season, setSeasonId: changeSeason }),
    [theme, setTheme, toggleTheme, season, changeSeason],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
