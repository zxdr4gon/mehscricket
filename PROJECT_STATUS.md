# Cricket Statistics Platform — Project Status

> **Purpose:** This is the current handoff document. Update it whenever a meaningful task or development phase is completed, and before ending a work session that may need to be resumed later.

## Current stage

**Stage:** Phase 1 (Foundation) complete and deployed. Phase 2 (Data pipeline) code is written and passes its synthetic-layout tests, but it is **NOT complete**: it has not yet been verified against the real published CSVs, which the sandbox could not download (blocked host). Phase 2 is awaiting those files.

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
- **Team identity:** `src/config/team.ts`. The team name is a **placeholder** ("Team name (to be confirmed)").
- **Logo:** original file `imgs/logo.png` (160×160 px, unchanged). A copy is served from `public/brand/logo.png`.

## Inputs still required from the owner

- [x] GitHub repository available (`zxdr4gon/mehscricket`)
- [x] Vercel project connected to the repository
- [x] Published CSV URLs for all six season tabs supplied
- [ ] Official team name confirmed
- [ ] Real published CSVs supplied as files for Phase 2 verification (Google Sheets host blocked in the build sandbox)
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

### Phase 2 — Data pipeline (in progress, not complete)
- Cricket logic: overs notation (`6.2` = 38 balls, invalid balls digit rejected), score parsing (runs and wickets independent), Result mapping (WON→WIN, LOST→LOSS, TIED→TIE, NO RESULT), blank/dash/zero/invalid distinction.
- Layout parsing for Batting (header row 3, data row 5), Bowling and MatchHistory (header row 2, data row 4), with header validation. MatchHistory column J (Notes) is not part of the layout and is never read.
- Refresh: per-season loading of the three CSVs; unchanged downloads skipped; quiet 5-minute refresh while visible; quiet updates shown on navigation; manual refresh shown immediately; last good data kept on failure; empty or header-broken data rejected.
- Visible "Last updated" time and "Refresh data" control in the footer.
- Tests: 72 passing, using synthetic CSVs built to the documented layout. **These are not yet real-data tests.**
- Not done: tests against the six real published CSVs; cross-check of the published data against the spec; confirmation that the browser can fetch the Google CSV URLs (CORS).

### Not yet done (intentionally)
- No statistics, match, or player content (Phases 3–5). Pages are placeholders.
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


### Phase 2 handoff (incomplete)

- **Date:** 2026-12-27
- **Phase/task:** Phase 2 — Data pipeline (code written; real-data verification pending)
- **What changed:** Cricket logic helpers, layout-driven CSV parsing, refresh state machine, footer status and manual refresh control.
- **Files created or modified:** `src/domain/cricket/*`, `src/data/**` (types, parsing, refresh), `src/components/layout/DataStatus.tsx`, `src/components/layout/Footer.tsx`, `src/App.tsx`, `src/vite-env.d.ts`, `src/test/csvBuilders.ts`, `src/test/setup.ts`, `src/styles/global.css`, `package.json` (papaparse 5.4.1, @types/papaparse 5.3.15).
- **Tests/checks run and results:** typecheck pass; lint pass; 72 unit/component tests pass (synthetic layouts only); production build pass; 6 Playwright tests pass.
- **Deployment status:** Not pushed to `main` yet. Phase 2 is on branch `phase-2-data-pipeline` until it passes real-data verification.
- **Known issues or blockers:** Real published CSVs could not be downloaded from the build sandbox. The browser's ability to fetch the Google CSV URLs (CORS) is unverified.
- **Exact next step:** Owner supplies the six published CSVs as files. Then: add them as real-data fixtures, run the parser against them, report any data anomalies, fix only genuine parser bugs, and then complete Phase 2 verification.
