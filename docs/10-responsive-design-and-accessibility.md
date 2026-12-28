# 10 — Responsive Design and Accessibility

## Supported browsers

Test latest stable versions:
- Windows: Chrome, Edge, Firefox.
- macOS: Safari, Chrome.
- Android: Chrome.
- iPhone/iPad: Safari.

Do not target Internet Explorer or obsolete browser versions.

## Responsive requirements

- Desktop: full navigation, clear multi-column layouts, comfortable tables.
- Tablet: adapt grids and chart columns without clipping.
- Mobile: compact navigation, stacked analytics, readable stat cards, nearly full-screen player overlay.
- Tables may scroll horizontally when necessary.
- Avoid tiny tap targets and cramped controls.
- Check portrait and landscape where relevant.

## Accessibility

- All interactive controls are keyboard accessible.
- Visible focus indicators.
- Semantic headings and buttons.
- Accessible labels for selectors, toggles, and modal controls.
- Modal supports sensible focus behavior and Escape to close where appropriate.
- Sufficient contrast in both themes.
- Do not communicate comparison status by color alone; use labels/icons or another accessible cue.
- Respect `prefers-reduced-motion`.
- Provide chart descriptions or summaries for visitors who cannot interpret the visual chart.
- Ensure text remains readable at browser zoom.

## PWA

Support installation where the browser/platform allows it. Do not promise identical installation prompts across all browsers.
