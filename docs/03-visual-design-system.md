# 03 — Visual Design System

## Direction: Midnight Analytics

A premium but restrained sports analytics interface. It should feel deliberate, modern, and data-focused without looking like a generic AI dashboard.

## Color approach

- Foundation: deep navy, near-black, charcoal.
- Accent: electric blue, used selectively.
- Supporting colors: derived from the actual team identity and chosen for chart readability.
- Dark theme is default.
- Light theme is designed intentionally, with its own surfaces, borders, text hierarchy, and chart palette.

Proposed palette (2026-12-28): the navy and blue values from the original Blue Demon Cricket site, as tokens in `src/styles/global.css`. Pending owner approval; not locked.

Do not finalize exact hex values until the owner provides the team logo and any official color codes. Claude may inspect the logo and propose a palette, but must show the proposed palette to the owner for approval before locking it in.

## Logo and assets

- Use the original supplied logo file.
- Preserve its proportions and identity.
- Do not redraw, reinterpret, or replace it.
- Create practical favicon/PWA icon crops or exports from the supplied logo where possible, without changing its identity.
- Keep the original source asset in the project.
- If a source asset is unsuitable for a particular use, explain why and ask before creating a materially different mark.

## Typography and layout

- Prioritize legibility, consistent hierarchy, and clear numeric alignment.
- Use restrained typography; avoid novelty fonts.
- Use consistent spacing, radii, and component dimensions.
- Align statistical values carefully.
- Use tabular numerals for key statistics where supported.
- Avoid oversized hero areas and unnecessary decorative panels.

## Components

Use a consistent visual language for:
- Header and navigation.
- Season selector and theme toggle.
- Stat cards.
- Leaderboards.
- Sortable tables.
- Match cards.
- Player cards and initials avatars.
- Profile overlay.
- Comparison view.
- Charts and tooltips.
- Empty/error states.

## Charts

- Clear labels and units.
- Tooltips with exact values.
- Color choices must remain legible in both themes.
- Avoid 3D charts, decorative effects, gradients on chart data, and animation that distracts from reading data.
- Use responsive chart sizing.
- Provide a textual summary or accessible label where practical.

## Motion

Use subtle transitions only. Respect reduced-motion preferences. No elaborate animation system or heavy animation dependency.
