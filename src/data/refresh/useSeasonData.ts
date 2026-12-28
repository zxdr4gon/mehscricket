import { useContext } from 'react';
import { SeasonDataContext, type SeasonDataValue } from './seasonDataContext';

export function useSeasonData(): SeasonDataValue {
  const value = useContext(SeasonDataContext);
  if (value === null) {
    throw new Error('useSeasonData must be used inside SeasonDataProvider');
  }
  return value;
}
