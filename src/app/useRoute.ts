import { useCallback, useEffect, useState } from 'react';
import { normalizePath, splitTarget } from './router';

interface Location {
  path: string;
  search: string;
}

function currentLocation(): Location {
  return { path: normalizePath(window.location.pathname), search: window.location.search };
}

export interface NavigateOptions {
  /** Replace the current history entry instead of adding one. */
  replace?: boolean;
  /** Scroll to the top after navigating. Defaults to true. */
  scroll?: boolean;
}

/** Minimal client-side routing: the path, its query string, and navigation between them. */
export function useRoute() {
  const [location, setLocation] = useState<Location>(currentLocation);

  useEffect(() => {
    const onPopState = () => setLocation(currentLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((target: string, options: NavigateOptions = {}) => {
    const next = splitTarget(target);
    const nextUrl = `${next.path}${next.search}`;
    const now = window.location.pathname + window.location.search;
    if (nextUrl !== now) {
      if (options.replace) window.history.replaceState(null, '', nextUrl);
      else window.history.pushState(null, '', nextUrl);
    }
    setLocation(next);
    if (options.scroll !== false) window.scrollTo(0, 0);
  }, []);

  return { path: location.path, search: location.search, navigate };
}
