# Changelog

A chronological record of meaningful project changes. Add new entries at the top. Keep entries factual; do not list planned work as completed work.

## [Unreleased]

### Visual redesign and homepage (2026-12-28; on `phase-3-statistics`, not merged)
- Restored the navy glass visual direction from the original Blue Demon Cricket site: navy gradient hero bands, translucent header and phone tab bar, richer cards. The palette is proposed and pending owner approval (docs/03).
- Built the homepage: team hero with season record, season overview, top run scorers, top wicket takers, recent matches (newest first, from the Result column), and season records (highest score, most wickets, best economy, most boundaries, with ties listed). Uses existing pipeline data only; match detail pages and player profiles remain Phase 4.
- Removed instructional helper text from the stats pages. Sorting is shown by sort arrows on every column heading. The boundaries explanation and the team bowling footnote are kept as data explanations.
- Phone: the season label is visually hidden to make room; the footer clears the fixed tab bar.
- Tests: 198 unit/component tests; 40 Playwright tests.

### Phase 3 — Statistics pages (2026-12-28; implemented on `phase-3-statistics`, PR #3, not merged)
- Added the Batting page: season overview (total runs, highest score), four leaderboards (most runs, best average, best strike rate, most boundaries), a full sortable table, and two charts (runs distribution, runs versus strike rate).
- Added the Bowling page: season overview (total wickets), four leaderboards (most wickets, best average, best economy, best strike rate), a full sortable table, and two charts (wickets distribution, wickets versus economy).
- Spreadsheet averages, strike rates and economy are displayed as supplied.
- Team batting average and strike rate are not shown (owner decision: no valid aggregate basis in the current sheet).
- Team bowling average, economy and strike rate are calculated from raw season totals (runs conceded, wickets, balls), never by averaging player figures. They are shown only when every player row has valid values; 2025-26 is left out because three players have blank bowling inputs.
- Blank fours or sixes are treated as unavailable, not zero, and boundary values are never inferred. Most boundaries uses fours plus sixes for players with both recorded. The 10s column is shown separately until its meaning is confirmed.
- Missing values stay at the bottom when sorting in either direction. Blank, "-", zero and invalid values remain distinct.
- Added Recharts 3.11.3. The statistics pages load on demand.
- Tests: 178 unit/component tests; 40 Playwright tests (desktop and mobile).

### Phase 2 — Data pipeline (complete; merged to `main` in 61110a9; deployed)
- Added cricket helpers: overs notation (6.2 = 38 balls; invalid balls digit rejected), runs/wickets score parsing, Result mapping, blank/dash/zero/invalid handling.
- Added layout-driven CSV parsing for Batting, Bowling and MatchHistory with header validation. MatchHistory Notes (column J) is not read.
- Added season loading with unchanged-download detection, quiet 5-minute refresh while visible, navigation-timed application of quiet updates, and manual refresh.
- Added last-good-data preservation on failure, and visible "Last updated" plus "Refresh data" in the footer.
- Accepted the real sheet headers `Photo` (Batting) and `Runs` (Bowling) as aliases of the internal fields.
- Added report-only precomputed-stat consistency checks and newest-first match ordering (dates shown as supplied).
- Added the six real published CSVs as test fixtures and real-data tests. All six parse with zero validation issues; record counts match the sheets.
- Added browser tests for refresh behaviour (5-minute timer, manual refresh, unchanged/changed data, failed and empty refreshes keeping last good data, first-load failure and retry) using the real fixture CSVs.
- Removed the temporary `/diagnostics` page, its route, and its styles.
- Fixed ESLint so TypeScript files in `e2e/` are linted.
- Tests: 112 unit/component tests and 22 Playwright tests passing.

### Phase 1 — Foundation (2026-12-27)
- Added React + TypeScript + Vite project with custom CSS, Lucide icons, and placeholder pages.
- Added global header with logo, team name placeholder, season selector, theme toggle, and primary navigation (Home, Batting, Bowling, Matches, Players), plus footer.
- Added dark default and separately designed light themes, saved in browser storage.
- Added season selector limited to configured seasons (default 2026-27); selection persists across navigation.
- Added central season configuration with the six published CSV URLs (2026-27 and 2025-26).
- Added Vercel rewrite so direct page links work.
- Added Vitest, React Testing Library, Playwright, TypeScript checks, and ESLint, with passing tests.
- Pinned Playwright to 1.63.0 to match the browser available in the build environment.
- Placeholders pending owner input: team name, accent palette, logo resolution for PWA icons.

### Planning baseline
- Prepared the product specification package for the single-team cricket statistics platform.
- Approved React, TypeScript, Vite, custom CSS, Recharts, Papa Parse, and Lucide as the intended stack.
- Selected GitHub + Vercel as the deployment direction.
- Defined testing expectations using Vitest, React Testing Library, Playwright, TypeScript checks, and ESLint.
- Defined the published Google Sheets CSV data model and rules for parsing cricket statistics.
- Approved an installable PWA; offline statistics support is out of scope.
- Documented product scope, UX, visual design, data architecture, quality requirements, and implementation guidance.

### Important
This changelog records planning decisions only. No application code, tests, or deployment have been completed at this baseline.
