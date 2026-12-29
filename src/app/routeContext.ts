import { createContext, useContext } from 'react';
import type { NavigateOptions } from './useRoute';

export interface RouteValue {
  path: string;
  search: string;
  navigate: (target: string, options?: NavigateOptions) => void;
}

export const RouteContext = createContext<RouteValue | null>(null);

export function useRouteContext(): RouteValue {
  const value = useContext(RouteContext);
  if (!value) throw new Error('useRouteContext must be used inside RouteContext.Provider');
  return value;
}
