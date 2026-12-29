/**
 * Display-time photo URL handling. The sheet is never modified (owner decision, 2026-12-28).
 * GitHub "blob" page links are converted to their raw image URL; anything else must be http(s).
 * Returns null when there is no usable URL, so the UI shows the initials avatar instead.
 */
export function displayPhotoUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

  if (parsed.hostname === 'github.com') {
    const blob = parsed.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
    if (blob) {
      return `https://raw.githubusercontent.com/${blob[1]}/${blob[2]}/${blob[3]}`;
    }
  }
  return parsed.toString();
}

/**
 * Initials for the avatar fallback: first letters of the first and last names ("Abdul Rahman" ->
 * "AR"); a single word uses its first two letters ("Zain" -> "ZA").
 */
export function initialsFor(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return Array.from(words[0]).slice(0, 2).join('').toUpperCase();
  const first = Array.from(words[0])[0];
  const last = Array.from(words[words.length - 1])[0];
  return `${first}${last}`.toUpperCase();
}
