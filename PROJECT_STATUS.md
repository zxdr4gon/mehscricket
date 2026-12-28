# Cricket Statistics Platform — Project Status

> **Purpose:** This is the current handoff document. Update it whenever a meaningful task or development phase is completed, and before ending a work session that may need to be resumed later.

## Current stage

**Stage:** Phase 1 (Foundation) implemented and verified locally. Phase 2 (Data pipeline) has not started.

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

### Not yet done (intentionally)
- No CSV fetching, parsing, or data validation (Phase 2).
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
- **Exact next step:** Owner confirms team name, `10s` column meaning, and palette. Then start Phase 2 (data pipeline): fetch the six CSVs, parse all layouts, validate, ignore Notes, add refresh and last-updated.
