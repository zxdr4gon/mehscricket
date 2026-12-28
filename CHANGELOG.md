# Changelog

A chronological record of meaningful project changes. Add new entries at the top. Keep entries factual; do not list planned work as completed work.

## [Unreleased]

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
