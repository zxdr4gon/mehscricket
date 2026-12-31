# Cricket Statistics Platform — Project Status

> **Purpose:** This is the current handoff document. Update it whenever a meaningful task or development phase is completed, and before ending a work session that may need to be resumed later.

## Current stage

**Stage:** Public launch complete (2026-12-30). Phases 1–5 and Phase 7 (release) are complete. Phase 6 (PWA) is partly complete; see Deferred work.

**Production:** https://mehscricket.vercel.app. Deployment `dpl_6i4GJ54awGW2NF5JYte3bL6aNTAx` is READY, serving `main` at `05c9731` (PR #10). Vercel deployment protection is off (verified 2026-12-30). The owner checked live Google Sheets data and player photos on 2026-12-30.

**Merged to `main`, in order:** Phases 1–4 (PR #1–#4); UI copy cleanup (PR #5, `925c575`); documentation (PR #7, `4642c99`); Phase 5 player comparison (PR #6, `26a3212`); player card and rating system (PR #9, `3a6c84f`); launch checks (PR #10, `05c9731`). PR #8 was closed without merging, because PR #9 superseded it.

**Last verified checks** (on `release/launch-checks`, `226e5fc`, which is the same code as `main` at `05c9731`): typecheck, lint, 313 unit/component tests, 86 Playwright tests (desktop and phone viewport), and production build all pass.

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
- [ ] Owner to check the two Lake Park / Niles West conflicts and the other anomalies listed under Phase 2 (see below). Not blocking launch; the page does not show them.
- [ ] Meaning of the MatchHistory/Batting `10s` column confirmed (needed before any combined boundaries metric; see spec §6)
- [x] Larger logo: only 160×160 px available; a 512×512 icon was generated from it (soft). Owner should supply a true 512×512 original.
- [ ] Optional: official colour codes, player photos
- [x] Phase 4 reviewed and merged (PR #4, merge commit `b2c148a`, 2026-12-28)
- [x] Owner review and merge decision for PR #5 (UI copy cleanup): merged as `925c575`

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

### Player comparison (Phase 5) — complete; merged via PR #6 (`26a3212`)
- Two-player comparison at `/compare`, with entry from the Players page and profiles.

### Player card and rating system — complete; merged via PR #9 (`3a6c84f`)
- Night Pitch card (Concept A), rating model per `docs/15-rating-system.md`, PNG download, and manual entry. Manual entries are never saved or written to the spreadsheet data.
- PR #8 (earlier player-card implementation) was closed without merging.

### Launch checks — complete; merged via PR #10 (`05c9731`)
- 512×512 and 180×180 app icons, web manifest, and papaparse upgraded to 5.7.2 (security fix).

### Public launch — complete (2026-12-30)
- Production READY; deployment protection disabled; owner live checks passed.

### Deferred work (not launch blockers)
- **Owner maintenance instructions are not yet written.** Required by `docs/13` (completion definition) and by the launch checklist in `docs/11`. Covers: updating CSV data, adding a season, replacing assets, and troubleshooting.
- **Phase 6 installability:** manifest and icons are in place. No service worker, so browsers may not offer a full install prompt. Offline statistics are permanently excluded (not a deferred feature).
- **App icon quality:** the only logo source is 160×160 px. The 512×512 icon is upscaled and soft. A true 512×512 original would fix it.
- **npm audit:** 8 dev/test-only vulnerabilities remain (see Known issues).
- **Browser coverage:** Safari, Firefox, and real phones were not tested. Mobile results come from emulated viewports and the owner's live check.
- **Refresh-after-success:** the failed-refresh behaviour (keep last valid data) is in the spec, but the browser test covers a failed first load, not a failed refresh after success. Add a test if desired.
- **Owner decisions still open:** competition-rule confirmation of the bowling cap (`DECISIONS.md`); fate of the old `player-cards` page on the old site; meaning of the `10s` column; Lake Park 2026-03-23 and Niles West 2026-11-07 conflicts; Lake Park 2026-04-20 (lost although 55/5 in 8.2 overs beats 54/4 in 10 overs; possible rain/DLS, not inferred).
- **Minor:** light-theme contrast of the "N of M players" count on the Players page; "-" vs "–" for unavailable values; delete old remote branches (`docs/rating-system-spec`, `feature/rating-player-card`, others).

### Tests and checks (latest, `release/launch-checks` at `226e5fc`; same code as `main` at `05c9731`)
- `npm run typecheck`: pass.
- `npm run lint`: pass.
- `npx vitest run`: 313 tests pass (25 files).
- `npx playwright test`: 86 tests pass (desktop Chromium and Pixel 7 viewport).
- `npm run build`: pass.
- Not tested: real phones, Safari, Firefox.

### Known issues and blockers
- Live Google Sheets data and player photos were checked by the owner on the live site (2026-12-30). The sandbox cannot reach either.
- Player photos are hosted in the old repo `zx-dr4gon7/mecricket.github.io`. If that repo becomes private or is removed, photos fall back to initials. Keep it public, or move the photos into this project.
- npm audit: 8 remaining vulnerabilities, all in dev/test tooling (vitest, vite, esbuild, jsdom, parse5, tinypool). None are in the production bundle. Fixing them needs breaking upgrades (vitest 5, vite 8, jsdom 31), planned as a separate task. The papaparse high-severity advisory is fixed (5.7.2).
- Playwright is pinned to `1.63.0` (exact) to match the browser installed in the build environment.
- Data anomalies: see Deferred work above. None are shown on the site.

### Deployment status
- Vercel project `mehscricket` is linked to `zxdr4gon/mehscricket`. Production serves `main`.
- Latest production deployment: `dpl_6i4GJ54awGW2NF5JYte3bL6aNTAx` on `main` at `05c9731`, READY, aliased to `https://mehscricket.vercel.app` (verified 2026-12-30).
- Deployment protection: **disabled** (`ssoProtection.enabled: false`, verified 2026-12-30).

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
- **Next step:** none. Superseded by the launch handoff below.

### Launch handoff (2026-12-30)
- **What changed:** PR #10 merged (icons, manifest, papaparse 5.7.2). Production READY. Deployment protection disabled. Owner live checks passed.
- **Next step:** owner decides whether to ask for the maintenance instructions to be written (required by `docs/13` completion definition). Then the deferred items in Current progress can be taken one at a time.
