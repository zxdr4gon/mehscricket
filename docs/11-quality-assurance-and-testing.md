# 11 — Quality Assurance and Testing

## Approved tools

- Vitest: cricket calculations, parsing, validation, data refresh logic.
- React Testing Library: components and interactions.
- Playwright: end-to-end browser testing.
- TypeScript compiler checks.
- ESLint.

## Unit tests

Test:
- CSV parsing for all six sheet layouts.
- Header rows and leading blank rows.
- Correct column mapping.
- MatchHistory Notes exclusion.
- Blank, dash, zero, and invalid values.
- Score parsing.
- Overs conversion, including `6.2` → 38 balls.
- Invalid over notation.
- Sorting with missing values last in both directions.
- Match result mapping.
- Leaderboard direction.
- Comparison behavior for better/equal/missing values.
- Initials generation for player avatars.
- Failed image fallback.
- Refresh failure retaining last successful data.

## Component tests

Test:
- Season selector updates content.
- Theme toggle and persistence.
- Table sort toggling.
- Match filters and chronological reversal.
- Player directory alphabetical ordering.
- Profile overlay opens/closes and preserves directory context.
- Player comparison selectors and highlighting.
- Empty states and friendly errors.
- Responsive navigation behavior where testable.

## End-to-end tests

Test:
- Main pages load.
- Each configured season loads the correct data.
- Switching season updates all pages.
- Homepage charts reflect selected season.
- Batting and bowling tables sort correctly.
- Missing values stay at the bottom.
- Match filters work.
- Match result labels are correct.
- Profile overlays and comparison work.
- Theme preference persists.
- Mobile layouts do not overflow unexpectedly.
- PWA manifest and installability checks.
- Refresh failure does not erase valid data.

## Browser/device checks

At minimum, manually or through browser automation verify:
- Desktop Chrome and Edge.
- Firefox.
- Safari on macOS where available.
- Chrome on Android-sized viewport/device.
- Safari on iPhone/iPad-sized viewport/device.

Do not claim real-device testing if only viewport emulation was performed. State exactly what was tested.

## Launch checklist

- [x] All five pages implemented.
- [x] Both themes complete.
- [x] Team logo and palette approved.
- [x] All six CSV sources configured.
- [x] Notes excluded from application mapping.
- [x] Season selector updates all season-dependent content.
- [x] Player initials avatars work.
- [x] Cricket overs logic verified.
- [x] Score parsing and result mapping verified.
- [x] Tables, filters, and comparisons verified.
- [x] Refresh failure preserves prior dataset. Covered by `e2e/refresh.spec.ts` (16 tests, desktop and phone): a failed timer refresh, a failed manual refresh and an empty file each keep the last loaded figures and show the friendly message. Simulated server errors and empty files only; a real Google outage has not been tested.
- [x] Mobile and desktop layouts checked (emulated viewports and owner live check; Safari and Firefox not tested).
- [ ] Accessibility basics checked.
- [ ] PWA manifest/icons validated.
- [x] No offline statistics feature.
- [x] TypeScript checks pass.
- [x] ESLint passes.
- [x] Unit/component/E2E tests pass.
- [x] Production build succeeds.
- [x] Vercel deployment succeeds.
- [ ] Owner receives maintenance and troubleshooting instructions.
