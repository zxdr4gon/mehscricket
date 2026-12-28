import { createContext } from 'react';
import type { SeasonConfig } from '../config/seasons';
import type { Theme } from './preferences';

export interface PreferencesValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  season: SeasonConfig;
  setSeasonId: (id: string) => void;
}

export const PreferencesContext = createContext<PreferencesValue | null>(null);
