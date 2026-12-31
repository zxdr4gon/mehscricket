# Cricket Statistics Platform — Project Status

> **Purpose:** This is the current handoff document. Update it whenever a meaningful task or development phase is completed, and before ending a work session that may need to be resumed later.

## Current stage

**Stage:** Phases 1–4 are complete and merged into `main`. Phase 3 was merged via PR #3 (merge commit `49c5721`), and the owner approved the Phase 3 visual redesign and palette on 2026-12-28. Phase 4 was merged via PR #4 (merge commit `b2c148a`); production deployment `dpl_BdAWBRDxN2emTJUQ3FyKwfWy1NUS` is READY.

UI copy cleanup (two passes) was merged to `main` as `925c575` (PR #5).

Phase 5 (player comparison) is **merged** to `main` via PR #6 (merge commit `26a3212`), owner-approved. Production deployment `dpl_Fgk1nBAvR77nrWCyWZdEZvfuKu6s` reported READY. Production behaviour was not checked from the sandbox, which cannot reach `mehscricket.vercel.app`.

Rating system: mathematics approved by the owner on 2026-12-30 and written up in `docs/15-rating-system.md` on branch `docs/rating-system-spec` (documentation only). Concept A ("Night Pitch") is approved and implemented on branch `feature/rating-player-card` (pending owner review; not merged). PR #8 (player card) is unchanged and unmerged.

Tests on the PR #6 head (`5d8c487`): 258 unit/component tests and 70 Playwright tests pass. Typecheck, lint and the production build pass.

## Project summary

Build a polished, public, read-only cricket statistics website and installable PWA for one existing team.

- The website is for this specific team only, not a multi-team platform or SaaS.
- Anyone can browse. No accounts, login, or visitor editing.
- Google Sheets, published as CSVs, is the source of truth.
- The app should support the configured seasons and update data quietly.
- The design direction is restrained premium sports analytics: navy glass foundation, selective electric-blue accents, and a deliberately designed light theme.
- The app must work well on desktop and mobile.
- PWA installation is in scope; offline statistics support is explicitly out of scope.

## Approved technical direction

- React 18.3.1, TypeScript ~5.6, Vite 5, custom CSS
- Lucide icons
- Recharts 3.11.3 (pinned) and Papa Parse 5.4.1
- Vitest, React Testing Library, Playwright 1.63.0 (pinned), TypeScript checks, ESLint

Hosting/deployment: GitHub + Vercel. Vercel-provided domain (`mehscricket.vercel.app`); a custom domain can be considered later.

## Planning and specifications

- `README.md`
- `docs/00-master-specification.md` (authoritative)
- `docs/01` through `docs/13` (topic documents; see `docs/12-development-roadmap.md` for phases)

## Decisions that must not be silently changed

See `DECISIONS.md`. Key points: one team; public read-only; no offline statistics; no Records page or cross-season aggregates; no search across the site; player profiles in an overlay; initials avatars when no photo loads; MatchHistory Notes excluded; spreadsheet statistics authoritative; cricket overs notation.

## Configuration

- **Season sources:** `src/config/seasons.ts`. Holds the six published CSV URLs (2026-27 and 2025-26). Default season is 2026-27.
- **Team identity:** `src/config/team.ts`. The official team name is **Blue Demon Cricket** (confirmed by the owner, 2026-12-28).
- **Logo:** original file `imgs/logo.png` (160×160 px, unchanged). A copy is served from `public/brand/logo.png`.
- **Palette:** approved by the owner (2026-12-28) together with the Phase 3 visual redesign.

## Inputs still required from the owner

- [x] GitHub repository available (`zxdr4gon/mehscricket`)
- [x] Vercel project connected to the repository
- [x] Published CSV URLs for all six season tabs supplied
- [x] Official team name confirmed: Blue Demon Cricket (2026-12-28)
- [x] Real published CSVs supplied as files for Phase 2 verification (used as test fixtures only; the live site still reads the Google Sheets URLs)
- [x] Team palette and visual redesign approved (2026-12-28)
- [ ] Owner to check the two Lake Park / Niles West conflicts and the other anomalies listed under Phase 2 (see below)
- [ ] Meaning of the MatchHistory/Batting `10s` column confirmed (needed before any combined boundaries metric; see spec §6)
- [x] Larger logo: only 160×160 px available; a 512×512 icon was generated from it (soft). Owner should supply a true 512×512 original.
- [ ] Optional: official colour codes, player photos
- [x] Phase 4 reviewed and merged (PR #4, merge commit `b2c148a`, 2026-12-28)
- [ ] Owner review and merge decision for PR #5 (UI copy cleanup)

## Current progress

### Phase 1 — Foundation (complete; on `main`)
- React + TypeScript + Vite project scaffolded.
- Global header (logo, team name, season selector, theme toggle, primary navigation), footer.
- Five primary routes: Home, Batting, Bowling, Matches, Players. Unknown addresses show a not-found message.
- Dark default theme and a separately defined light theme, both via CSS variables. Theme choice saved in browser storage.
- Season selector showing only configured seasons; defaults to the latest; selection persists and survives navigation.
- Central season configuration containing the six CSV URLs. No URLs are hardcoded in components.
- Storage access wrapped so blocked storage does not break the site.
- Responsive layout foundation; reduced-motion respected; visible focus styles; skip link.
- Vercel SPA rewrite (`vercel.json`) so direct links to pages work.

### Phase 2 — Data pipeline (complete; merged to `main` via PR #1 (`1fe1755`) and PR #2 (`61110a9`); deployed)
- Cricket logic: overs notation (`6.2` = 38 balls, invalid balls digit rejected), score parsing (runs and wickets independent), Result mapping (WON→WIN, LOST→LOSS, TIED→TIE, NO RESULT), blank/dash/zero/invalid distinction.
- Layout parsing for Batting (header row 3, data row 5), Bowling and MatchHistory (header row 2, data row 4), with header validation. MatchHistory column J (Notes) is never read.
- Refresh: per-season loading of the three CSVs; unchanged downloads skipped; quiet 5-minute refresh while visible; quiet updates shown on navigation; manual refresh shown immediately; last good data kept on failure; empty or header-broken data rejected.
- Visible "Last updated" time and "Refresh data" control in the footer.
- Header aliases accepted to match the real sheets: Batting `Photo` (as well as `Photo URL`), Bowling `Runs` (as well as `Runs conceded`). No spreadsheet renames.
- Precomputed-stat consistency checks (report-only, never overwrite sheet values).
- Matches are sorted newest first. Dates are shown exactly as supplied; no season date-range enforcement.
- Real-data fixtures: `src/data/fixtures/real/*.csv` (copies of the six published sheets with identical cell content).
- Record counts from parsers: Batting 2025-26 = 13, Bowling 2025-26 = 10, Matches 2025-26 = 5; Batting 2026-27 = 4, Bowling 2026-27 = 4, Matches 2026-27 = 2.
- **Data anomalies reported to owner (source data NOT modified; asserted as-is in tests):**
  - Niles West 2026-11-07 is in both MatchHistory tabs with different results: 2025-26 LOST 60/3 v 61/1; 2026-27 WON 60/3 v 54/9.
  - Lake Park 2026-03-23 is in both tabs with different results: 2025-26 LOST 45/7 v 61/8; 2026-27 WON 45/7 v 43/10.
  - 2025-26 tab contains 2026-11-07 (outside 2025-26 by the season label; the site does not enforce date ranges).
  - Lake Park 2026-04-20: LOST although 55/5 (8.2 ov) beats 54/4 (10 ov). Possibly rain/DLS; not inferred.
  - Kris (2026-27 Batting): 7 runs in 1 innings, but HS cell is blank.
  - Names with trailing spaces in source: "Eshan", "Murtuza" (trimmed on read).
  - `10s` column meaning still unconfirmed. Do not build boundary metrics from it.
  - Photo URLs point to an external GitHub repo; a failed photo falls back to initials.

### Phase 3 — Statistics pages and visual redesign (complete; merged to `main` via PR #3, merge commit `49c5721`)
- Batting page: season overview (total runs, highest score); leaderboards (most runs, best average, best strike rate, most boundaries); full sortable table; charts (runs distribution, runs versus strike rate).
- Bowling page: season overview (total wickets; team bowling average, economy and strike rate calculated from raw season totals of runs conceded, wickets and balls, only when every player row has valid values); leaderboards; full sortable table; charts (wickets distribution, wickets versus economy).
- Team bowling figures for 2026-27: 157 runs, 18 wickets, 138 balls → average 8.72, economy 6.83, strike rate 7.67. 2025-26 is not calculated because Anas, Kris and Rishi have blank runs, wickets and balls in the source; the page names them.
- No team batting average or strike rate is shown (owner decision, 2026-12-28).
- Blank fours or sixes are unavailable, not zero. Boundary values are never estimated. Most boundaries = fours plus sixes only, for players with both recorded. The 10s column is shown separately and excluded until its meaning is confirmed.
- Sorting: first click sorts best first, a second click reverses; missing values stay at the bottom in both directions; tables scroll sideways inside their own box on phones.
- Leaderboards: no qualification thresholds; players with no valid value are left out; ties ordered by name.
- Charts show an explanation instead when there are fewer than 2 valid points.
- Stats pages (Batting, Bowling) and their Recharts code load on demand.
- Homepage (team hero and season record, season overview, top run and wicket takers, recent matches, season records) pulled forward from Phase 4 at owner request.
- Visual redesign: navy glass direction from the original Blue Demon Cricket site, translucent header and phone tab bar, separately designed dark and light themes. **Approved by the owner on 2026-12-28, including the palette.**
- Known limits: browser tests use fixture data served by the test, not the live sheets. Visual checks were done on desktop and one phone view only, not on real devices.

### Phase 4 — Matches, players and homepage charts (merged to `main` as `b2c148a`; production READY)
- Approved scope and decisions: `DECISIONS.md` entry "2026-12-28 — Phase 4 approved scope (owner)".
- Matches list (`/matches`): result filter with counts, newest or oldest first, links to each match.
- Match detail (`/matches/<date>-<opponent>`, with `-2`/`-3` suffixes for collisions): team and opponent scores with overs, previous and next match in the season, note that player figures are not recorded in the source. Cross-season conflicts (Lake Park 2026-03-23 and Niles West 2026-11-07) are no longer shown on the page (removed in the UI copy cleanup, PR #5). The comparison logic stays in the domain layer and is tested. Notes are never shown.
- Players directory (`/players`): search and sort work together. Roles come only from the sheets a player appears on (Batting, Bowling, Batting & Bowling). Duplicate names are kept separate and flagged.
- Profile overlay at `?player=<key>`: full screen on phones, panel on desktop; focus trapped, Escape closes, focus returns to the opener, page scroll locked; follows the selected season.
- Photos: GitHub `/blob/` links converted to raw image URLs at display time; the sheet is not modified; initials when no photo is available or it fails to load.
- Homepage: four Recharts charts (runs per match, wickets per match, results, runs scored against runs conceded), lazy-loaded; recent matches link to their detail pages.
- Routing: `/matches/:id` supported; nav highlights section pages; `useRoute` exposes the query string; `RouteContext` provides navigation to pages.
- Lazy loading: Batting, Bowling, Matches, Match detail, Players and the homepage charts each load on demand (see the bundle note below).
- Tests: unit and component 226 passed; Playwright 56 passed (40 existing plus 16 Phase 4, desktop Chromium and phone viewport). Typecheck, lint and production build pass.
- Main bundle: about 194 KB (63 KB gzip), down from 210 KB before lazy-loading the Matches, Match detail and Players pages. Recharts code loads only on the stats pages and homepage charts.
- Not done (intentional): no per-match player figures (not in the sources); no scorecards; no player comparison (Phase 5).

### Not yet done
- UI copy cleanup review and merge decision (PR #5).
- Phase 5 — Player comparison (PR open, not merged).
- Rating system: visual concepts, then implementation (both pending owner approval).
- Phase 6 — PWA offline support and installation behaviour (icons and manifest added on `release/launch-checks`).

### Tests and checks (latest run, branch `ui-copy-cleanup`)
- `npx tsc --noEmit -p tsconfig.json`: pass.
- `npx eslint src e2e`: pass.
- `npx vitest run`: 226 tests pass (20 files, including the explanatory-copy scan).
- `npx playwright test`: 56 tests pass on desktop Chromium and the phone viewport.
- `npm run build`: pass.
- Not tested: real phones or Safari/Firefox. Mobile results are viewport emulation only.

### Known issues and blockers
- The live Google Sheets cannot be reached from the sandbox; live data has been checked by the owner's browser only.
- Playwright is pinned to `1.63.0` (exact) to match the browser installed in the build environment.
- npm audit reports 8 vulnerabilities in dev dependencies (3 moderate, 2 high, 3 critical). Not yet reviewed; to be addressed before release.

### Deployment status
- Vercel project `mehscricket` is linked to `zxdr4gon/mehscricket`. Production serves `main`.
- Latest production deployment: `dpl_BdAWBRDxN2emTJUQ3FyKwfWy1NUS` on `main` at `b2c148a`, READY.
- Deployment protection (SSO) is **enabled** on the Vercel project. It must be disabled before public launch.

## Development session handoff

### Phase 2 handoff (complete)
- **Date:** 2026-12-28
- **What changed:** Real-data parsing, refresh behaviour, header aliases, consistency checks, newest-first matches, browser refresh tests. Temporary diagnostics page removed.
- **Known issues carried forward:** Data anomalies listed above await owner review.

### Phase 3 handoff (complete; merged)
- **Date:** 2026-12-28
- **What changed:** Stats domain logic, stats components, Batting and Bowling pages, homepage, visual redesign, Recharts, stats browser tests.
- **Next step:** none; merged. Owner approved the visual redesign and palette.

### Phase 4 handoff (merged; production READY)
- **Branch:** `phase-4-matches-players` merged as `b2c148a`.
- **What changed:** Matches list, match detail, players directory and overlay, photo display conversion, homepage charts, route context, lazy-loaded pages.
- **Next step:** owner reviews PR #5 (UI copy cleanup). Phase 5 starts only after owner approval.
