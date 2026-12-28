# 09 — Technical Architecture

## Approved stack

- React
- TypeScript
- Vite
- Custom CSS
- Recharts
- Papa Parse
- Lucide icons

Avoid Tailwind, Next.js, a database, unnecessary backend services, and heavy animation libraries unless a concrete need is identified and the owner approves it.

## Suggested structure

```text
src/
  app/
    App.tsx
    routes-or-page-state.tsx
  components/
    layout/
    navigation/
    stats/
    tables/
    charts/
    players/
    matches/
    feedback/
  pages/
    HomePage.tsx
    BattingPage.tsx
    BowlingPage.tsx
    MatchesPage.tsx
    PlayersPage.tsx
  data/
    csv/
    config/
    parsing/
    validation/
    refresh/
  domain/
    cricket/
    types/
    formatting/
  hooks/
  styles/
  assets/
public/
  icons/
  manifest.webmanifest
```

This is a suggested organization, not a mandate to over-engineer. Keep modules cohesive and the code understandable.

## Data flow

1. Season configuration identifies three published CSV URLs.
2. Data service fetches the CSVs.
3. Papa Parse parses source rows.
4. Parsing/validation layer maps documented fields and ignores MatchHistory Notes.
5. Domain layer handles cricket-specific conversions, such as overs-to-balls and score parsing.
6. UI receives typed, validated season data.
7. Refresh validates new data before replacing the active dataset.

Do not place parsing logic inside visual components.

## State and persistence

Use local browser storage only for small preferences such as:
- Selected season.
- Theme.

Do not store user accounts, personal profiles, or offline statistics. Handle unavailable or blocked storage gracefully.

## Routing and profile overlays

Use a simple routing approach suitable for five pages. Player profile overlays may be controlled by selected player state and should preserve directory scroll position. Avoid introducing a complex routing system without need.

## PWA

- Provide a web app manifest and appropriate icons.
- Use a service worker only if needed for installability.
- Do not cache CSV data or statistics for offline use.
- Do not implement an offline data screen or claim offline support.
- Static app-shell caching must not create an offline statistics experience.

## Performance

- Keep dependencies lean.
- Lazy-load player photos.
- Avoid duplicate CSV requests.
- Avoid unnecessary state updates and rerenders.
- Keep charts responsive and performant.
- Do not introduce complex caching infrastructure.
