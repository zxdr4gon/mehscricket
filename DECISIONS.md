# Project Decision Log

This file records approved product and technical decisions. It is a durable reference, not a list of suggestions. Do not reverse or reinterpret a decision without asking the user and receiving explicit approval.

The detailed specifications remain the primary source for implementation requirements. This file captures the major decisions that are especially important to preserve.

## Product scope

- Build for one existing cricket team only.
- This is a new, standalone project. Do not reuse or replace features from the user's other cricket website.
- The site is public and read-only. No visitor accounts, login, or editing.
- The focus is cricket statistics, analytics, player profiles, match history, and meaningful visualizations.

## Design and navigation

- Visual direction: restrained premium sports analytics, called “Midnight Analytics.”
- Dark theme is the default; a deliberately designed light theme is also required.
- Use the team's existing official name, logo, and colors. Do not invent or redesign its identity.
- Main navigation: Home, Batting, Bowling, Matches, Players.
- No Records page.
- No global search, player search, table search, or opponent search.
- Players are shown alphabetically. Selecting a player opens a large scrollable overlay/modal; it does not navigate to a separate profile page.
- Missing or broken player photos use an initials avatar.

## Seasons and statistics

- The global season selector controls all season-dependent pages and player statistics.
- Only configured seasons appear.
- Do not show career aggregates, season-by-season player progression, or cross-season aggregate statistics.
- No leaderboard qualification thresholds at launch.
- Batting and bowling pages include overview metrics, leaderboards, and full sortable statistics tables.
- Player comparison is for two players and uses direction-aware comparisons. Missing or incomparable values are neutral.
- Catches are included in player profiles and comparisons; there is no separate Fielding page.
- Do not fabricate missing statistics or display undefined calculations as numeric values.

## Matches and cricket-specific logic

- Match cards are ordered newest first by default.
- Match filters: All, Wins, Losses, Ties, No Results.
- The spreadsheet Result field is authoritative. Do not infer or overwrite a result from the scores.
- Support ties and no-results even if current data does not contain them.
- Do not build individual player match scorecards; the source data does not provide them.
- Match Notes column J must not be mapped, interpreted, displayed, searched, or used.
- Overs are cricket notation, not decimal numbers: `9.2` means 9 overs and 2 balls. Convert to balls for sorting/calculations where required.
- Spreadsheet precomputed batting average, strike rate, bowling economy, bowling average, and bowling strike rate are authoritative. Use supplied values; do not silently replace them with recalculated values.
- Blank, dash, and zero have distinct meanings. Follow the data specification and do not treat them as interchangeable.

## Data and refresh

- Google Sheets is the source of truth.
- Publish all six configured season tabs as CSVs.
- The site refreshes data quietly about every five minutes while active, with a manual refresh option and a last-updated timestamp.
- Validate incoming data before replacing the last successfully loaded dataset.
- On fetch failure, preserve the last good dataset and show a friendly message/retry option.
- The site ignores MatchHistory column J even though the published CSV contains it.

## PWA, hosting, and stack

- Deliver a responsive website and installable PWA from the same React project.
- Offline statistics support is explicitly rejected. Statistics require an internet connection.
- GitHub + Vercel is the approved hosting/deployment direction.
- Start with the Vercel-provided domain; custom domain is optional later.
- Approved stack: React, TypeScript, Vite, custom CSS, Recharts, Papa Parse, Lucide icons.
- Avoid unnecessary Next.js complexity, a database, and heavy animation libraries.

## Quality and delivery

- Testing stack: Vitest, React Testing Library, Playwright, TypeScript checks, ESLint.
- Test data parsing, cricket calculations/formatting, season switching, comparisons, sorting, filters, themes, mobile layouts, PWA installation, and failed refresh behavior.
- Support the agreed current stable browsers listed in the master specification.
- Prioritize accessibility, responsive behavior, performance, and clear error/empty states.
- Do not call the project complete until the launch criteria in the specification have passed.

## Working with the user

- The user is not expected to edit code manually.
- Give exact, numbered, beginner-friendly instructions whenever the user must perform a manual action or upload a file.
- Name the exact file and destination, explain the clicks/commands, and state what success should look like.
- Prefer complete replacement files over partial code snippets.
- Work in phases and verify each phase before moving on.
- Do not assume that a file was uploaded, a setting was changed, a test passed, or a deployment succeeded. Verify it.
- If repository access or an external integration is unavailable, explain the limitation and give the user the simplest exact workaround.

## 2026-12-28 — Visual redesign and homepage (owner request)

- Owner asked for the original Blue Demon Cricket site's visual identity (navy gradients, glass header and tab bar, richer cards) to return. This revises the spec's visual direction (docs/00 §5) for hero bands, the header, the phone tab bar and the modal backdrop. Gradients stay off chart data.
- The palette was taken from the original site and approved by the owner on 2026-12-28 (docs/03). Exact values are tokens and can change.
- The homepage is pulled forward from Phase 4 at the owner's request. It uses only data already in the pipeline: team totals, match results from the Result column, top run scorers and wicket takers, recent results, and season records computed by the existing rules. Match detail pages and player profiles remain Phase 4.
- The homepage hero is a substantial navy band, which revises the "no oversized hero" rule in docs/00 §4.
- Official team name confirmed by the owner (2026-12-28): Blue Demon Cricket. Used in `src/config/team.ts`, the page title and the UI.
- Instructional helper text is removed from the final UI. Data explanations (for example the boundaries note and the team bowling footnote) stay.
- Team batting average and strike rate remain omitted. Team bowling average, economy and strike rate are calculated from raw season totals only when every player row is valid.

## 2026-12-28 — Phase 4 approved scope (owner)

- Scope: match cards and filters; match detail pages; player directory, search, sort and profile overlay; homepage four charts. Player comparison stays in Phase 5.
- No individual scorecards: the sources do not record player figures per match. Nothing is inferred from season totals.
- Conflicting matches across seasons: each season is shown exactly as its own sheet records it. Nothing is chosen or changed. A data-quality note appears on the affected match detail page and shows the other season's record.
- Photos: GitHub `/blob/` image links are converted to raw image URLs at display time only. The Google Sheets are not modified. Initials are the fallback if an image fails to load.
- Player roles are labelled from recorded data only: Batting, Bowling, or Batting & Bowling. A tab a player appears in is not a permanent role.
- Match URLs: date plus opponent slug, with a suffix for collisions.
- Homepage charts: runs scored per match; wickets taken per match; results distribution; runs scored versus runs conceded by match (grouped bars, chronological).
- Season switching updates the directory, any open profile, and match pages consistently.


## 2026-12-28 — UI copy cleanup (owner)

- Explanatory text and data caveats are removed from the interface so it reads as a finished site. Removed: the match-detail cross-season warning and its table; the "player figures not recorded" note; stat-tile hint lines; the batting boundaries explanation and 10s note; the bowling team footnote; chart descriptions and insufficient-data messages; homepage record detail lines and the empty-records message; the duplicate-name caveat on player profiles; the footer data-source tagline.
- This supersedes the Phase 4 approved display of a data-quality note on the match detail page (decision 1 in the Phase 4 entry above). It also supersedes the Phase 3 decision that kept the boundaries note and the team bowling footnote.
- Not changed: each season's figures are still shown exactly as its own sheet records them. The cross-season comparison logic (`matchConflicts`) remains in the code and its tests, but is not displayed.
- Charts with insufficient data are hidden rather than explained.
- Unavailable values still show "-" (hyphen), as in the existing specification and tests.

## 2026-12-28 — UI copy cleanup, second pass (owner)

- Visitors see statistics and navigation, not explanations of them. No visible text explains data quality, missing values, calculations or sources. Missing values show "-". Empty leaderboards show "-".
- An incomplete download is rejected quietly, and the last good figures stay on screen. Data checks still run internally.
- Genuine error, retry and loading messages remain. Empty-state messages for lists with no records and no search matches remain.
- A source scan test (`src/test/noExplanatoryCopy.test.ts`) enforces this for UI files.

## 2026-12-29 — Phase 5 player comparison scope (owner)

- Entry points from the Players page and from each player profile. No new navigation tab.
- Route `/compare?a=&b=`. Exactly two players; the same player cannot fill both slots.
- Duplicate names use plain numbered labels ("Ali", "Ali 2"), with no explanatory text.
- No charts in this version.
- Show comparisons and favourable-value indicators even for small samples. Matches and Innings stay visible so the context is clear.
- The 10s column stays excluded until its meaning is confirmed. Boundaries are never combined.
- Fielding (Catches) is a separate section, not merged into Batting.
- Swap and clear controls are provided.
- Existing player photos and initials fallbacks are reused.
- Favourable-value indicators are subtle. No overall winner is declared.
- Desktop: aligned side-by-side columns with statistic labels between them. Mobile: stacked selectors, with side-by-side values in each row.
- Season switching: selections re-resolve in the new season, and a player absent from it clears their slot.
- Verified 2026-12-29: sheet averages, strike rates and economy match raw totals in both seasons (`consistency.ts` and real-data tests pass, 33 tests). The consistency module only reports; it never changes values.
- Verified 2026-12-29: the role rule below is applied, so 2025-26 Anas, Kris and Rishi are labelled Batting; their all-"-" or blank bowling rows do not count.

## 2026-12-29 — Phase 5 empty slot and directory (owner)

- When one comparison slot is empty, its selector prompt is shown and that column carries no values. Dashes are not filled down an empty column. A selected player with a missing statistic still shows "-".
- Players with neither meaningful batting nor bowling figures stay in the Players directory. They show no role label on cards or profiles.

## 2026-12-29 — Role classification (owner)

- A player's role comes from meaningful recorded figures only, not from the presence of a row.
- Batting counts when any of Innings, Runs, Balls, Strike rate, Average, Not outs, Highest score, Fours or Sixes is a recorded value (a genuine zero counts). Bowling counts when any of Innings, Wickets, Balls, Overs, Runs conceded, Economy, Average or Strike rate is a recorded value.
- A row that is only blank or "-" does not establish participation, and neither does a row that contains only Matches. Catches and 10s are not used to establish either discipline.
- Roles: Batting, Bowling, Batting & Bowling, or Neither (no meaningful figures in either).
- Example: 2025-26 Zayed (0 wickets, economy 7.85) is Batting & Bowling. Anas, Kris and Rishi (2025-26) are Batting.
- Profiles show a Batting or Bowling section only when that discipline counts. Catches stay in the Fielding section for any player.
- The "Neither" label is not shown on cards or profiles.

## Player card (owner, 2026-12-29)

Superseded in part by the 2026-12-30 decisions below. Superseded items: "no overall rating", the raw statistics sections on the card, and the "no helper text" wording as it applied to the earlier layout. Everything else here stays in force.

- Owner-approved exception to "Do not reuse or replace features from the user's other cricket website": the player card is rebuilt inside this platform. The old `player-cards` page is kept on the old site until the new feature is verified; what happens to it afterwards is a separate owner decision.
- The card has no overall rating or score of any kind, no "Estimate" or similar label, and no helper text, footnotes, or caveats.
- Statistics come from the spreadsheet as displayed, or as typed in manual mode. Nothing is recalculated, and fours and sixes are never combined. The 10s column is not used.
- Role uses the approved role classification rules.
- The card keeps the Blue Demon Cricket logo and team name, and a 720 × 1000 canvas.
- Two modes: automatic (from the current season's data) and manual (for players not in the spreadsheet). Both use the same card and PNG export.
- Manual entries stay on the page. They are not saved, uploaded, or written into the spreadsheet data. Manual mode does not change the site's read-only data.
- If a photo prevents PNG export, the card silently falls back to initials. No warning is shown.
- Full specification: `docs/14-player-card.md`.

## Player rating system (owner, 2026-12-30)

- Approved specification: `docs/15-rating-system.md`. It is the authoritative source for the rating mathematics.
- **Reverses** the earlier "no overall rating" card decision. OVR is now shown on the player card.
- Every card shows four attributes on a 1–99 scale: BAT, POW, TEMPO, BOWL. OVR is shown separately.
- Card types: All-Rounder (default), Batter, Bowler. They are chosen manually, never inferred. Card type changes only the OVR weights; all four attributes stay visible.
- Missing data is set to 40. A genuine zero is evidence. Invalid or inconsistent data is set to 40 and flagged internally only. No data-quality warnings or explanations appear on the website.
- Spreadsheet statistics remain authoritative. BAT uses the sheet's Average directly when D ≥ 1; the Runs-based formula applies only when D = 0 (not-outs).
- Club medians and σ are frozen (v1). Benchmarks come only from club data. No T20 or external population is used. Bowling is 10-over cricket.
- No bowling cap is assumed. Calculations use observed sample sizes only. Competition-rule confirmation remains a separate open item.
- Visual design: Concept A ("Night Pitch") approved 2026-12-30. Implemented on `feature/rating-player-card` and merged to `main` via PR #9 (`3a6c84f`). Live on production as of 2026-12-30.
