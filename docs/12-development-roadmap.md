# 12 — Development Roadmap

Build incrementally. Each phase must be checked before moving to the next. Avoid a single enormous untested code dump.

## Phase 0 — Inputs and project setup

Owner supplies or completes:
- Team name.
- Existing logo file.
- Official colors if known.
- Six published CSV URLs.
- GitHub repository.
- Vercel connection.

Claude must inspect the logo and propose a palette for owner approval. Claude must verify CSV structure against this specification before implementing the parser.

## Phase 1 — Foundation

- Initialize Vite + React + TypeScript.
- Set up linting and tests.
- Create global layout and navigation.
- Implement theme system and persistence.
- Implement season configuration.
- Build responsive design foundation.

Acceptance: project builds, navigation works, theme toggle works, season selector is present and correctly configured.

## Phase 2 — Data pipeline

- Implement typed data models.
- Fetch published CSVs.
- Parse all specified layouts.
- Validate data.
- Ignore Notes.
- Implement cricket score and overs helpers.
- Add refresh and last-updated behavior.

Acceptance: all six CSVs parse correctly; invalid data does not crash app; tests cover key cricket logic.

## Phase 3 — Statistics pages

- Batting overview, leaderboards, full table, charts.
- Bowling overview, leaderboards, full table, charts.
- Sorting and missing-value behavior.

Acceptance: figures match source values; sorting and chart logic verified.

## Phase 4 — Matches, players and homepage (revised 2026-12-28)

- Match cards, filters, reverse-order control.
- Match detail pages (team totals; no individual scorecards: not in the sources).
- Player directory, search and sort; player profile overlay (batting, bowling, catches).
- Homepage four charts.
- Empty and malformed-data states.

Acceptance: result labels and score/overs match the specification; selected-season data only; no player comparisons.

## Phase 5 — Player comparison

- Two-player comparison at `/compare?a=&b=`, with entry from the Players page and each profile (no new navigation tab).
- Batting, Bowling and Fielding (Catches) sections; no charts.
- Swap and clear controls; the same player cannot fill both slots; numbered labels for duplicate names.
- Subtle better-value indicator only when both values are valid and different; no overall winner.
- Season switching re-resolves both players and clears any player absent from the new season.
- Reuses existing photos and initials fallbacks.

Acceptance: selected-season data only; comparison behavior tested, including missing, zero, duplicate and season-switch cases; no spreadsheet figures recalculated. (Directory, photos and profile overlay moved to Phase 4.)

## Phase 6 — PWA and polish

- Manifest and icons.
- Responsive refinements.
- Accessibility checks.
- Performance improvements.
- Browser checks.

Acceptance: installability works where supported; no offline statistics caching.

## Phase 7 — Release

- Full test suite.
- Production build.
- GitHub push and Vercel deployment.
- Verify live deployment.
- Provide owner handoff and maintenance instructions.

Acceptance: launch checklist in `11-quality-assurance-and-testing.md` is complete, with any known limitations explicitly disclosed.

## Change control

If Claude identifies a requirement that conflicts with the source data or another approved decision:
1. Explain the conflict in plain language.
2. Identify the affected requirement.
3. Recommend the least disruptive option.
4. Ask the owner before changing scope or source-of-truth behavior.

Do not silently invent data or features.
