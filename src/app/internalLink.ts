import type { MouseEvent } from 'react';
import type { NavigateOptions } from './useRoute';

/** Client-side navigation for same-site links. Modified clicks keep the browser's default. */
export function handleInternalLink(
  event: MouseEvent<HTMLAnchorElement>,
  target: string,
  navigate: (target: string, options?: NavigateOptions) => void,
  options?: NavigateOptions,
) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(target, options);
}
