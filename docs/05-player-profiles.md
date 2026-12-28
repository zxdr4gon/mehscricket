# 05 — Player Profiles and Directory

## Directory

- Alphabetical player grid, sorted by first name.
- Only players present in the selected season's data.
- Player cards contain the player's image/avatar and name; avoid stat clutter.
- No search field.
- Grid adapts to viewport width.

## Photo handling

The batting sheet's Photo URL column is the approved source for player photos.

When the URL is blank, invalid, inaccessible, or the image fails to load:
- Show a designed initials avatar.
- Normally use the first letter of the first and last names.
- For a single-word name, use the first two letters.
- Keep avatar styling consistent in directory cards, profile overlays, and comparison UI.
- Do not use random stock images or generate fictional player portraits.

Images should be appropriately sized and lazy-loaded where useful. Avoid layout shifts while images load.

## Profile overlay

Clicking a player card opens a large scrollable modal/overlay, not a separate page. Closing it returns to the same directory position. On mobile, use a nearly full-screen presentation.

Content order:
1. Player identity header.
2. Batting statistics.
3. Bowling statistics.
4. Fielding statistics (currently catches).
5. Relevant charts, only when data supports them.

Use clear stat groupings and prominent headline values. Do not render one giant table.

## Missing values

- Display unavailable statistics as `-`.
- Do not turn blank values into zero.
- Do not fabricate averages or rates.
- A player who did not bowl, or has zero wickets, must not receive a misleading bowling average.
- Undefined values must never appear as `NaN` or `undefined`.

## Season behavior

Player statistics are strictly for the globally selected season. Do not show career aggregates, historical progression, or cross-season totals. The player's identity/profile destination should remain consistent across seasons where they appear.
