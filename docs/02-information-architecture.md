# 02 — Information Architecture

## Primary navigation

| Destination | Purpose |
|---|---|
| Home | Season snapshot, core analytics, recent matches, player highlights |
| Batting | Batting overview, leaderboards, full batting table, charts |
| Bowling | Bowling overview, leaderboards, full bowling table, charts |
| Matches | Chronological match cards and result filters |
| Players | Alphabetical player directory and profile overlays |

No Records page and no Fielding page.

## Global shell

Header:
- Existing team logo.
- Team name.
- Season selector.
- Theme toggle.
- Primary navigation.

The header should remain compact. On smaller screens, use a deliberate mobile navigation pattern that keeps season and theme controls accessible without crowding.

Footer:
- Compact team identity.
- Relevant data-source/last-updated information where useful.
- No oversized promotional section.

## Navigation behavior

- Changing page must not reset the selected season.
- Changing season updates every season-dependent page.
- Theme preference persists.
- Opening and closing a player profile returns the visitor to the same directory context and scroll position.
- Match cards do not open a detail page.

## No-search rule

Do not add global search, Ctrl+K, player search, table search, or opponent search. The Players directory is alphabetical. Filters and sorting are the approved discovery tools.
