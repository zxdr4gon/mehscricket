# Cricket Statistics Platform — Project Status

> **Purpose:** This is the current handoff document. Update it whenever a meaningful task or development phase is completed, and before ending a work session that may need to be resumed later.

## Current stage

**Stage:** Phase 1 and Phase 2 complete and deployed. Phase 3 (Statistics pages) is implemented on branch `phase-3-statistics` (PR #3, open, not merged) and awaiting owner review. Phase 4 has not started.

## Project summary

Build a polished, public, read-only cricket statistics website and installable PWA for one existing team.

- The website is for this specific team only, not a multi-team platform or SaaS.
- Anyone can browse. No accounts, login, or visitor editing.
- Google Sheets, published as CSVs, is the source of truth.
- The app should support the configured seasons and update data quietly.
- The design direction is restrained premium sports analytics: dark navy foundation, selective electric-blue accents, and a deliberately designed light theme.
- The app must work well on desktop and mobile.
- PWA installation is in scope; offline statistics support is explicitly out of scope.

## Approved technical direction

- React 18, TypeScript, Vite 5, custom CSS
- Lucide icons (in use)
- Recharts and Papa Parse (approved; added when the phase that needs them starts)
- Vitest, React Testing Library, Playwright, TypeScript checks, ESLint (in use)
- Papa Parse 5.4.1 (in use from Phase 2)

Hosting/deployment: GitHub + Vercel. Vercel-provided domain (`mehscricket.vercel.app`); a custom domain can be considered later.

## Planning and specifications

- `README.md`
- `docs/00-master-specification.md` (authoritative)
- `docs/01` through `docs/13` (topic documents; see `docs/12-development-roadmap.md` for phases)

## Decisions that must not be silently changed

See `DECISIONS.md`. Key points: one team; public read-only; no offline statistics; no Records page or cross-season aggregates; no search; player profiles in an overlay; initials avatars; MatchHistory Notes excluded; spreadsheet statistics authoritative; cricket overs notation.

## Configuration

- **Season sources:** `src/config/seasons.ts`. Holds the six published CSV URLs (2026-27 and 2025-26). Default season is 2026-27.
- **Team identity:** `src/config/team.ts`. The official team name is **Blue Demon Cricket** (confirmed by the owner, 2026-12-28).
- **Logo:** original file `imgs/logo.png` (160×160 px, unchanged). A copy is served from `public/brand/logo.png`.

## Inputs still required from the owner

- [x] GitHub repository available (`zxdr4gon/mehscricket`)
- [x] Vercel project connected to the repository
- [x] Published CSV URLs for all six season tabs supplied
- [x] Official team name confirmed: Blue Demon Cricket (2026-12-28)
- [x] Real published CSVs supplied as files for Phase 2 verification (used as test fixtures only; the live site still reads the Google Sheets URLs)
- [ ] Owner to check the two Lake Park / Niles West conflicts and the other anomalies listed under Phase 2 (see below)
- [ ] Meaning of the MatchHistory/Batting `10s` column confirmed (needed before any combined "Most boundaries" metric; see spec §6)
- [ ] Team palette approved (accent colour in `src/styles/global.css` is a placeholder)
- [ ] Larger logo (PNG or SVG, at least 512×512 px) for PWA icons in Phase 6; current logo is 160×160 px
- [ ] Optional: official colour codes, player photos

## Current progress

### Completed (Phase 1 — Foundation)
- React + TypeScript + Vite project scaffolded.
- Global header (logo, team name placeholder, season selector, theme toggle, primary navigation), footer.
- Five primary routes: Home, Batting, Bowling, Matches, Players. Unknown addresses show a not-found message.
- Dark default theme and a separately defined light theme, both via CSS variables. Theme choice saved in browser storage.
- Season selector showing only configured seasons; defaults to the latest; selection persists and survives navigation.
- Central season configuration containing the six CSV URLs. No URLs are hardcoded in components.
- Storage access wrapped so blocked storage does not break the site.
- Responsive layout foundation; reduced-motion respected; visible focus styles; skip link.
- Vercel SPA rewrite (`vercel.json`) so direct links to pages work.

### Phase 2 — Data pipeline (complete; merged to `main` in `61110a9`; deployed)
- Cricket logic: overs notation (`6.2` = 38 balls, invalid balls digit rejected), score parsing (runs and wickets independent), Result mapping (WON→WIN, LOST→LOSS, TIED→TIE, NO RESULT), blank/dash/zero/invalid distinction.
- Layout parsing for Batting (header row 3, data row 5), Bowling and MatchHistory (header row 2, data row 4), with header validation. MatchHistory column J (Notes) is not part of the layout and is never read.
- Refresh: per-season loading of the three CSVs; unchanged downloads skipped; quiet 5-minute refresh while visible; quiet updates shown on navigation; manual refresh shown immediately; last good data kept on failure; empty or header-broken data rejected.
- Visible "Last updated" time and "Refresh data" control in the footer.
- Header aliases accepted to match the real sheets: Batting `Photo` (as well as `Photo URL`), Bowling `Runs` (as well as `Runs conceded`). Mapped to the same internal fields; no spreadsheet renames.
- Precomputed-stat consistency checks (report-only, never overwrite sheet values).
- Matches are sorted newest first. Dates are shown exactly as supplied; no season date-range enforcement.
- Real-data fixtures: `src/data/fixtures/real/*.csv` (copies of the six published sheets with identical cell content; git stores them with LF line endings instead of the original CRLF; they contain the Notes column, which the parser never reads).
- Real-data results (live diagnostics, owner-run): all six URLs HTTP 200 from the browser; zero validation issues; zero consistency notes.
- Record counts from parsers: Batting 2025-26 = 13, Bowling 2025-26 = 10, Matches 2025-26 = 5; Batting 2026-27 = 4, Bowling 2026-27 = 4, Matches 2026-27 = 2.
- Tests: 112 unit/component tests passing across 11 files (synthetic layouts plus real-data fixture tests in `src/data/parsing/realData.test.ts`). 22 Playwright browser tests passing (desktop Chromium and Pixel 7 viewport): 8 in `e2e/refresh.spec.ts` (real fixture CSVs served to the browser in place of Google; Playwright clock used for the 5-minute timer) plus 3 smoke tests.
- Browser refresh checks verified: initial "Last updated" time; manual refresh fetches immediately; 5-minute timer fetches; unchanged data leaves the displayed time unchanged; changed data from the timer is held until navigation, then shown; failed timer refresh keeps last data and shows "We couldn't update the figures just now. Showing the last loaded figures."; empty timer refresh is rejected, last data kept, and shows "The new figures were incomplete, so the last loaded figures are still shown."; failed manual refresh keeps last data; first-load failure shows "Statistics unavailable" with a working retry.
- Limitation: refresh tests use fixture data served by the test, not the live Google Sheets. The three smoke tests do load the real URLs, which the sandbox blocks (no effect on their results).
- Vercel rewrite NOT used for CORS: direct browser fetch works.
- **Data anomalies reported to owner (source data NOT modified; asserted as-is in tests):**
  - Niles West 2026-11-07 is in both MatchHistory tabs with different results: 2025-26 LOST 60/3 v 61/1; 2026-27 WON 60/3 v 54/9.
  - Lake Park 2026-03-23 is in both tabs with different results: 2025-26 LOST 45/7 v 61/8; 2026-27 WON 45/7 v 43/10.
  - 2025-26 tab contains 2026-11-07 (outside 2025-26 by the season label; owner says they will correct it; the site does not enforce it).
  - Lake Park 2026-04-20: LOST although 55/5 (8.2 ov) beats 54/4 (10 ov). Possibly rain/DLS; not inferred.
  - Kris (2026-27 Batting): 7 runs in 1 innings, but HS cell is blank.
  - Names with trailing spaces in source: "Eshan", "Murtuza" (trimmed on read).
  - `10s` column meaning still unconfirmed (evidence suggests innings with 10+ runs). Do not build boundary metrics from it.
  - Photo URLs point to an external GitHub repo; a failed photo falls back to initials.
- Live-sheet fetch was confirmed by the owner's browser diagnostics before the diagnostics page was removed. The sandbox cannot reach Google Sheets, so it has not been re-checked from the sandbox.

### Visual redesign and homepage (2026-12-28; owner request, on `phase-3-statistics`)
- Visual direction revised per owner request (see DECISIONS.md and docs/00 §5): navy gradient hero bands, translucent header and phone tab bar, richer cards. Both themes are designed separately. The palette is PROPOSED from the original Blue Demon Cricket site and is pending owner approval.
- Homepage built (pulled forward from Phase 4 at owner request): team hero and season record, season overview, top run scorers, top wicket takers, recent matches, season records. Only existing pipeline data is used. Match detail pages and player profiles remain Phase 4.
- Stats pages: instructional helper text removed; sort arrows on every heading. Data explanations kept (boundaries note, team bowling footnote).
- Open for owner: approve the palette. The official team name is now Blue Demon Cricket.
- Visual check: desktop and phone, dark and light, all three pages, after the redesign.

### Phase 3 — Statistics pages (implemented; awaiting review on `phase-3-statistics`; not merged)
- Batting page: season overview (total runs, highest score); leaderboards (most runs, best average, best strike rate, most boundaries); full sortable table; charts (runs distribution, runs versus strike rate).
- Bowling page: season overview (total wickets; team bowling average, economy and strike rate calculated from raw season totals of runs conceded, wickets and balls, only when every player row has valid values); leaderboards (most wickets, best average, best economy, best strike rate); full sortable table; charts (wickets distribution, wickets versus economy).
- Spreadsheet averages, strike rates and economy are shown as supplied. Team bowling figures (average = runs ÷ wickets; economy = runs ÷ (balls ÷ 6); strike rate = balls ÷ wickets) are calculated from raw totals, never by averaging player figures. 2026-27: 157 runs, 18 wickets, 138 balls (23.0 overs) → 8.72, 6.83, 7.67. 2025-26: not calculated, because Anas, Kris and Rishi have blank runs, wickets and balls in the source; the page names them.
- No team batting average or strike rate is shown (owner decision, 2026-12-28): the source has no valid aggregate basis for them in the current sheet.
- Blank fours or sixes are unavailable, not zero. A blank value is never inferred. Boundary values are never estimated.
- Most boundaries = fours plus sixes only, for players with both values recorded (note on the page says how many players qualify). The 10s column is shown separately and excluded until its meaning is confirmed.
- Sorting: first click sorts best first, a second click reverses; missing values stay at the bottom in both directions; the table scrolls sideways inside its own box on phones.
- Leaderboards: keep the current behaviour and explanation. No qualification thresholds; players with no valid value are left out; ties ordered by name.
- Charts use Recharts 3.11.3 (pinned). Charts with fewer than 2 valid points show an explanation instead.
- The statistics pages load on demand, keeping the first-visit bundle at about 60 KB gzipped (Recharts is about 134 KB gzipped and loads only on those two pages).
- Visual check: desktop dark and light (batting and bowling), phone dark (bowling), taken before the team bowling tiles were added. The team bowling tiles have not been visually re-checked.
- Tests: 198 unit/component tests across 17 files; 40 Playwright tests (20 on desktop Chromium, 20 on the Pixel 7 viewport), including the statistics browser tests. Typecheck, lint and production build pass.
- Known limits: the browser tests use fixture data served by the test, not the live sheets. Checked visually on desktop and one phone profile only, not on real devices.

### Phase 4 — Matches, players and homepage (implemented; on `phase-4-matches-players`; not merged)
- Approved scope and decisions: `DECISIONS.md` entry "2026-12-28 — Phase 4 approved scope (owner)". Player comparison stays in Phase 5.
- Done: Matches list and filters, match detail with cross-season warning, Players directory with search and sort, profile overlay with deep link and focus handling, photo conversion with initials fallback, four homepage charts, recent matches linked to detail pages.
- Routing: `/matches/:id` added; nav highlights section pages; `useRoute` exposes the query string; `RouteContext` supplies navigation to pages.
- Tests run: unit 226 passed; Playwright 54 passed (desktop and phone); typecheck, lint and build pass.
- Main bundle is about 210 KB (67 KB gzip), up from about 182 KB, because the Matches, Match detail and Players pages load eagerly. Possible follow-up: lazy-load them.
- Not done: no per-match player figures (not in the sources); no scorecards; no player comparison.
- Pending: owner review of the PR and preview; palette approval (still open from Phase 3).

### Open decisions for the owner (Phase 3)
- None for Phase 3. Owner decisions applied: blank 4s/6s unavailable; leaderboard behaviour kept; no inferred boundary values; team-level averages and strike rates omitted.
- The 10s column meaning (still open from Phase 2).

### Not yet done (intentionally)
- No match, homepage, or player content (Phases 4–5). Home, Matches and Players remain placeholders.
- No PWA manifest or icons (Phase 6).

### Tests and checks run (local)
- `npm run typecheck`: pass.
- `npm run lint`: pass, no warnings.
- `npm test` (Vitest, 4 files, 18 tests): pass.
- `npm run build`: pass.
- `npm run test:e2e` (Playwright, Chromium, desktop and Pixel-7 viewport emulation, 6 tests): pass.
- Not tested: real phones or Safari/Firefox. Mobile results are viewport emulation only.

### Known issues and blockers
- Team name, palette, and logo resolution pending owner input (see above). Placeholders are clearly marked in code.
- Playwright is pinned to `1.63.0` (exact) to match the browser installed in the build environment.
- npm audit reports 8 vulnerabilities in dev dependencies (3 moderate, 2 high, 3 critical). Not yet reviewed; to be addressed before release.
- Vercel deployment of commit `dd42619`: built and READY (deployment `dpl_C1oSohyTgChHdNTC6zEEJzb1cEEv`). The served HTML references the built JS and CSS. In-browser rendering on the live site has not been checked by hand.

### Deployment status
- Vercel project `mehscricket` is linked to `zxdr4gon/mehscricket` (`main`).
- Deployment protection (SSO) is **enabled** on the Vercel project. It must be disabled before public launch (see the owner instructions in the session summary).

## Development session handoff

- **Date:** 2026-12-27
- **Phase/task:** Phase 1 — Foundation
- **What changed:** Project scaffold, season configuration with six CSV URLs, header/nav/footer, theme system, season selector, placeholder pages, test and lint setup, Vercel rewrite.
- **Files created or modified:** `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `eslint.config.js`, `playwright.config.ts`, `vercel.json`, `.gitignore`, `index.html`, `public/brand/logo.png` (copy), `src/**`, `e2e/smoke.spec.ts`, `PROJECT_STATUS.md`, `CHANGELOG.md`.
- **Tests/checks run and results:** typecheck, lint, 18 unit/component tests, production build, 6 Playwright tests — all pass (see above).
- **Deployment status:** Pushed to `main` as `dd42619`; Vercel production deployment READY (see Deployment status above).
- **Known issues or blockers:** See above.


### Phase 2 handoff (complete)

- **Date:** 2026-12-28
- **Phase/task:** Phase 2 — Data pipeline. Complete. Merged to `main` via PR #1 (`1fe1755`) and PR #2 (`61110a9`). Production deployment `dpl_3vniuoJGq6tAFHGqq1EUSGueqLFS` READY.
- **What changed:** Real-data parsing, refresh behaviour, header aliases, consistency checks, newest-first matches, browser refresh tests. Temporary diagnostics page removed.
- **Tests/checks (final Phase 2 run):** typecheck, lint, 112 unit/component/real-data tests (11 files), production build, 22 Playwright tests (desktop and mobile profiles).
- **Known issues carried forward:** Data anomalies listed above await owner review. The live-sheet fetch could not be re-checked from the sandbox.
- **Next:** Phase 3 — see the Phase 3 handoff below.

### Phase 3 handoff

- **Date:** 2026-12-28
- **Phase/task:** Phase 3 — Statistics pages (Batting and Bowling), implemented on `phase-3-statistics`, PR #3 open.
- **What changed:** Stats domain logic (`src/domain/cricket/{stats,sorting,charts,format}.ts`), components (`src/components/stats/*`), `BattingPage.tsx`, `BowlingPage.tsx`, lazy loading in `App.tsx`, stats styles in `global.css`, Recharts 3.11.3, `e2e/stats.spec.ts` and `e2e/support/sheets.ts`. Owner decisions applied: no team batting average/strike rate; blank boundaries stay unavailable. Team bowling average/economy/strike rate added from raw totals (2026-27 only; 2025-26 left out, see Phase 3 notes).
- **Tests/checks (final run):** typecheck, lint, 198 unit/component tests (17 files), production build, 40 Playwright tests (desktop and Pixel 7).
- **Next step:** Owner reviews the preview and PR #3 and approves before merge. Phase 4 does not start until Phase 3 is approved.
