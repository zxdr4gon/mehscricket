import { useCallback, useEffect, useState } from 'react';
import { normalizePath } from './router';

function currentPath(): string {
  return normalizePath(window.location.pathname);
}

/** Minimal client-side routing for the five primary pages. */
export function useRoute() {
  const [path, setPath] = useState<string>(currentPath);

  useEffect(() => {
    const onPopState = () => setPath(currentPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((target: string) => {
    const next = normalizePath(target);
    if (next !== currentPath()) {
      window.history.pushState(null, '', next);
    }
    setPath(next);
    window.scrollTo(0, 0);
  }, []);

  return { path, navigate };
}
