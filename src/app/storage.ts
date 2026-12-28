/**
 * Safe wrappers around localStorage. Storage can be blocked or unavailable
 * (private browsing, disabled cookies); the site must keep working without it.
 */

export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage unavailable: the preference simply will not persist.
  }
}
