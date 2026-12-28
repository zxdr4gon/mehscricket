import { createContext } from 'react';
import type { SeasonDataset } from '../types';

export interface SeasonDataValue {
  dataset: SeasonDataset | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  /** ISO time of the displayed dataset, or null when nothing is loaded yet. */
  lastUpdated: string | null;
  refreshing: boolean;
  /** Friendly message for visitors; never a technical detail. */
  error: string | null;
  refresh: () => void;
}

export const SeasonDataContext = createContext<SeasonDataValue | null>(null);
