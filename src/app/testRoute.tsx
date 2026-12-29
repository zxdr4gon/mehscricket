import type { ReactNode } from 'react';
import { RouteContext, type RouteValue } from './routeContext';

/** Test-only route provider. The navigate function records targets instead of changing the URL. */
export function TestRoute({ children, path = '/', search = '', navigate }: {
  children: ReactNode;
  path?: string;
  search?: string;
  navigate?: RouteValue['navigate'];
}) {
  const value: RouteValue = { path, search, navigate: navigate ?? (() => {}) };
  return <RouteContext.Provider value={value}>{children}</RouteContext.Provider>;
}
