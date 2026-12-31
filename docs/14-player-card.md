# 14. Player card

Status: approved by the owner (2026-12-29), with manual entry added by correction. Superseded in part on 2026-12-30: the card design is now Concept A, and the card shows the four rating attributes and OVR instead of raw statistics sections. See `docs/15-rating-system.md` and `DECISIONS.md`. Kept as the record of the 2026-12-29 decisions. The earlier implementation on branch `player-card` (PR #8) was closed without merging.

## Purpose

A shareable image (PNG) of one player's statistics, designed for the Blue Demon Cricket brand. Two ways to make one:

1. **Automatic (From the spreadsheet):** choose a player from the current season. The card is filled from the existing platform data.
2. **Manual (Enter manually):** someone types a player's name, optional photo, and statistics. This covers players who are not in the spreadsheet.

Both modes use the same card design and the same PNG export.

## Where it lives

- Page: `/card`, lazy-loaded like `/compare`. Not a new navigation tab.
- Automatic mode: `/card?player=<player key>` opens with that player selected. The season is the one chosen in the header.
- Entry points: a "Create card" action on each player profile (automatic, pre-selected), and a "Player card" action on the Players page next to "Compare players" (opens the page with no player).
- Manual mode: `/card?mode=manual`. A "Player card" link sits on the Players page beside "Compare players".

## Card content (the only content on the card)

- Blue Demon Cricket logo and team name (kept, as approved).
- Player name, photo or initials, and season label.
- Role label from the approved role rule: Batting, Bowling, or Batting & Bowling. Players with neither batting nor bowling figures show no role label.
- Batting section (shown only when the player has batting figures): Matches, Innings, Runs, Balls, Strike rate, Average, Not outs, Highest score, Fours, Sixes. Fours and sixes are shown as separate values.
- Bowling section (shown only when the player has bowling figures): Matches, Innings, Wickets, Overs, Runs conceded, Economy, Average, Strike rate.
- Catches: shown as a tile inside the Batting section when there is a batting section. Otherwise shown in its own Fielding section. Shown only when a catches value exists.

Not on the card, ever: an overall rating or score of any kind, an "Estimate" or similar label, footnotes, caveats, disclaimers, or helper text. The 10s column is not used.

## Values

- **Automatic mode:** values are the spreadsheet's displayed values. Blank or dash shows "-". Zero shows 0.
- **Manual mode:** values are shown exactly as typed. An empty field shows "-". Nothing is calculated from typed values.
- No stat is recalculated, averaged, or derived in either mode. No qualification thresholds.

## Manual mode rules

- Fields mirror the automatic card: name, optional photo, batting fields, bowling fields, catches.
- A batting section appears when any batting figure (other than Matches) has a value. A bowling section appears when any bowling figure (other than Matches) has a value. A zero counts as a value. Matches alone does not count, matching the platform rule.
- Bowling Balls is not on the approved bowling card, so it does not count for manual entries. The platform rule for the Players page is unchanged.
- Role uses the same rule as the platform, applied to the entered figures.
- Manual entries stay in the page only. They are not saved, uploaded, or written to the spreadsheet data, and they never change the platform's dataset.
- The uploaded photo is used only on that page and is not stored.
- Season label: the season chosen in the header.

## Layout

- Fixed canvas: 720 × 1000 pixels. Three columns for lists of three or more statistics.
- Header (logo, team name) and name block at the top. The photo or initials area is fixed in height.
- The statistics area fills the rest of the card, divided between the sections that are present.
- With both batting and bowling, the two sections share the area evenly.
- With only one section (batting-only or bowling-only), that section fills the statistics area and the photo area grows. The card has no empty section and no blank gap.
- Tiles shorter than 66 pixels show the label on the left and the value on the right, on one line, so they never overlap.

## Export

- The PNG download uses the same canvas as the preview.
- File name: `<player name>-blue-demon-card.png` (lowercase, hyphens for spaces). Manual mode uses the typed name, or `player` if none.
- If a player's photo cannot be exported (for example, a remote image that blocks canvas export), the card silently falls back to initials and exports. No warning or message is shown.
- Fonts are loaded before drawing, so the PNG does not use a fallback font.

## Accessibility and responsive behaviour

- The preview scales to the phone width with no horizontal page scrolling.
- Form fields have visible labels. The mode switch and Download button are real buttons with text labels.
- The preview canvas has an accessible name, and the card's text values are also present in the page's form or selection, so the page works without reading the image.

## Tests

- Unit: card values match the spreadsheet display; blank and dash show "-"; zero shows 0; fours and sixes stay separate; no rating or boundaries total; role label rule; batting-only and bowling-only cards have only their sections; "Neither" has no role label.
- Unit: manual entries produce the same card structure; empty fields show "-"; manual data never changes the dataset.
- Layout: with one section, the statistics area is filled, with no empty space left.
- Page (component tests): automatic selection shows the card; manual typing updates the card; mode switch works.
- Browser: the card opens from a profile, the PNG downloads on desktop and mobile, and there is no horizontal scroll.

## Documentation

- DECISIONS.md: owner decisions for the player card (2026-12-29).
- CHANGELOG.md and PROJECT_STATUS.md: updated when the feature is complete and verified.
