# Changelog

A chronological record of meaningful project changes. Add new entries at the top. Keep entries factual; do not list planned work as completed work.

## [Unreleased]

### Public launch (2026-12-30; PR #10 merged to `main` as `05c9731`)
- Production READY on `05c9731` (`dpl_6i4GJ54awGW2NF5JYte3bL6aNTAx`), served at `https://mehscricket.vercel.app`.
- Vercel deployment protection disabled (verified 2026-12-30).
- Owner checked live Google Sheets data and player photos on 2026-12-30.
- Launch checks merged: 512×512 and 180×180 app icons, web manifest, papaparse 5.4.1 → 5.7.2.
- Documentation closeout: status, roadmap, checklist, and rating status updated to match `main`.
- Known remaining items are listed under Deferred work in `PROJECT_STATUS.md`.

### Launch checks: app icon, manifest, papaparse security fix (2026-12-30; branch `release/launch-checks`)
- Added 512×512 app icon (`public/brand/icon-512.png`, upscaled from the 160×160 logo, so it is soft) and a 180×180 Apple touch icon.
- Added `public/manifest.webmanifest` (name, colours, icons only; offline and install behaviour are still Phase 6).
- Upgraded papaparse 5.4.1 → 5.7.2 (exact pin) to fix a high-severity CSV denial-of-service advisory.
- Remaining npm audit items (8) are in dev and test tools only (vitest, vite, esbuild, jsdom, tinypool); fixing them needs a breaking major upgrade, planned separately.
- Checks: typecheck, lint, 313 unit tests, 86 browser tests, and build all pass.

### Player card: Night Pitch implementation (2026-12-30; branch `feature/rating-player-card`)
- Rating model implemented per `docs/15-rating-system.md`, with internal validation flags.
- Card redrawn to approved Concept A (720 × 1000): real photo or initials fallback, two-line wrap for long names, All-Rounder / Batter / Bowler selector, PNG export.
- Automatic cards from the season's sheets; manual cards from typed figures only (never saved or written to the sheets).
- Tests: rating math against all 17 real records; card model and layout; browser tests for desktop and phone.
- Merged to `main` via PR #9 (`3a6c84f`). PR #8 (`player-card`) was closed without merging.

### Rating system specification (2026-12-30; branch `docs/rating-system-spec`)
- Added `docs/15-rating-system.md`: the approved mathematics for BAT, POW, TEMPO, BOWL and OVR, with frozen club constants, edge cases, and the recalculated 17-record table.
- Recorded the approved decisions in `DECISIONS.md`, including the reversal of the earlier "no overall rating" card decision.
- Documentation only. No application code changed. Visual concepts and implementation are not started.

### Phase 5 — Player comparison (2026-12-29; branch `phase-5-comparison`, merged to `main` as `26a3212` via PR #6)
- Comparison page at `/compare?a=<player>&b=<player>`, lazy-loaded. No new navigation tab. Entry points: a "Compare players" link on the Players page and a "Compare" action on each player profile.
- Two selectors with swap and clear controls. The same player cannot fill both slots. Duplicate names get plain numbered labels ("Ali", "Ali 2").
- Sections: Batting, Bowling and Fielding (Catches). Desktop uses aligned columns with each statistic label between the values. Mobile stacks the selectors and keeps the values side by side.
- A subtle dot marks the favourable value when both values are valid and different. Missing, invalid and equal values are not marked, and there is no overall winner. No charts.
- Statistics are the spreadsheet's supplied figures. The 10s column is not used. Bowling average and strike rate show "-" when no wickets were taken, as on the profile.
- Role classification now uses meaningful recorded figures only. A row that is only blank or "-" (or only Matches) does not make a player a batter or bowler. A genuine zero counts. Players with no meaningful figures are labelled "Neither", which is not displayed. Profiles hide a discipline section that does not apply.
- Season switching re-resolves both selections. A player absent from the new season clears their slot.
- Follow-up CSS fix (PR #6 head `5d8c487`): Compare links no longer underlined, comparison cards equal height when one slot is empty, spacing added between "Compare players" and the player count.
- Tests: 258 unit/component tests (32 new, including role classification, highlight rules, duplicate labels and selection rules); 70 Playwright tests (56 existing plus 14 new comparison tests on desktop and mobile).

### UI copy cleanup (2026-12-28; branch `ui-copy-cleanup`, PR #5, merged to `main` as `925c575`)
- Removed explanatory text and data caveats across the site: the match-detail cross-season warning and its table; the "player figures not recorded" note; stat-tile hint lines; the batting boundaries explanation and 10s note; the bowling team footnote; chart descriptions and insufficient-data messages (a chart with too little data is now hidden); homepage record detail lines and the empty-records message; the duplicate-name caveat on player profiles; the footer data-source tagline.
- Calculations, source data, navigation, filters, headings, labels, chart titles and error or loading states are unchanged. Unavailable values still show "-".
- Second pass: removed the empty-leaderboard sentence (now "-"), the "not recorded" fallbacks for missing dates and opponents (now "-"), the match and player not-found explanations, and the refresh message about incomplete figures. An incomplete download is still rejected and the last good figures stay on screen, without a message.
- Added a source scan test that fails if explanatory copy about data, calculations or missing values returns to any visible UI file.
- Tests updated for the removed copy: 226 unit/component tests and 56 Playwright tests pass.

### Phase 4 — Matches, players and homepage (2026-12-28; merged to `main` as `b2c148a`; production READY)
- Matches list at `/matches`: result filter (All, Won, Lost, Tied, No result, with counts), newest or oldest first, and links to each match.
- Match detail at `/matches/<date>-<opponent>` (suffix `-2`, `-3` for collisions): team and opponent scores with overs, previous and next match in the season, and the note that player figures are not recorded in the source.
- Cross-season conflicts (Lake Park 2026-03-23 and Niles West 2026-11-07) show a warning with each season's own sheet figures. Nothing is chosen or changed. (The warning was removed from the match page in the UI copy cleanup, 2026-12-28.)
- Players directory at `/players`: search and sort work together. Role labels come only from the sheets a player appears on (Batting, Bowling, Batting & Bowling). Duplicate names are kept separate and flagged.
- Player profile opens as an overlay at `?player=<key>` (full screen on phones, panel on desktop). Focus is trapped, Escape closes it, focus returns to the opener, and page scroll is locked. It follows the selected season.
- Photos are converted from GitHub `/blob/` links to raw image URLs at display time; the sheet is not modified. Initials are shown when no photo is available or it fails to load.
- Homepage charts (lazy-loaded Recharts): runs scored per match, wickets taken per match, results, and runs scored against runs conceded. Recent matches on the homepage link to their detail pages.
- Lazy loading: the Matches, Match detail and Players pages now load on demand, like Batting and Bowling. Homepage charts stay lazy.
- Direct navigation to every route (including a match detail address and a player link) is covered by a browser test.
- Routing: `/matches/:id` is supported; the Matches and Players navigation items stay highlighted on their sub-pages. The season data context can load another configured season on demand.
- Tests: 226 unit/component tests (17 Phase 4 domain tests, 9 Phase 4 component tests); 56 Playwright tests (40 existing plus 16 Phase 4).

### Visual redesign and homepage (2026-12-28; merged to `main` via PR #3, merge commit `49c5721`; design and palette approved by the owner)
- Restored the navy glass visual direction from the original Blue Demon Cricket site: navy gradient hero bands, translucent header and phone tab bar, richer cards. The palette was approved by the owner on 2026-12-28.
- Built the homepage: team hero with season record, season overview, top run scorers, top wicket takers, recent matches (newest first, from the Result column), and season records (highest score, most wickets, best economy, most boundaries, with ties listed). Uses existing pipeline data only; match detail pages and player profiles remain Phase 4.
- Removed instructional helper text from the stats pages. Sorting is shown by sort arrows on every column heading. The boundaries explanation and the team bowling footnote are kept as data explanations.
- Phone: the season label is visually hidden to make room; the footer clears the fixed tab bar.
- Tests: 198 unit/component tests; 40 Playwright tests.

### Phase 3 — Statistics pages (2026-12-28; merged to `main` via PR #3, merge commit `49c5721`)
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
