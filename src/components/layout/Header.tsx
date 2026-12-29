import type { MouseEvent } from 'react';
import { isSectionActive, NAV_ITEMS } from '../../app/router';
import { TEAM } from '../../config/team';
import { SeasonSelector } from './SeasonSelector';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

/** Lets modified clicks (new tab, etc.) use the browser's default behaviour. */
function handleInternalLink(
  event: MouseEvent<HTMLAnchorElement>,
  path: string,
  onNavigate: (path: string) => void,
) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  onNavigate(path);
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-top">
        <a
          href="/"
          className="brand"
          onClick={(event) => handleInternalLink(event, '/', onNavigate)}
        >
          <img src={TEAM.logoSrc} alt="" width={36} height={36} />
          <span>{TEAM.name}</span>
        </a>
        <div className="header-controls">
          <SeasonSelector />
          <ThemeToggle />
        </div>
      </div>
      <nav className="container primary-nav" aria-label="Primary">
        <ul>
          {NAV_ITEMS.map((item) => {
            const isCurrent = isSectionActive(item.path, currentPath);
            return (
              <li key={item.path}>
                <a
                  href={item.path}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={(event) => handleInternalLink(event, item.path, onNavigate)}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
