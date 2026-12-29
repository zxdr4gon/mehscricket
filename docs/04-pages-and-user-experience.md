# 04 — Pages and User Experience

## Home

Order:
1. Compact team identity and selected-season context.
2. Season snapshot.
3. Four analytics charts:
   - Runs scored per match, chronological.
   - Wickets taken per match, from opponent wickets in the opponent score.
   - Match results distribution: wins, losses, ties, no results.
   - Runs scored versus runs conceded by match (grouped bars, chronological).
4. Recent match cards.
5. Player highlights.

Do not create an oversized hero. All homepage data responds to the selected season.

## Batting

Order:
1. Season overview: total runs, batting average, strike rate, highest score.
2. Leaderboards: most runs, best average, best strike rate, most boundaries.
3. Full batting statistics table.
4. Relevant visualizations: runs distribution and runs versus strike rate.

Default full-table sort is most runs first.

## Bowling

Order:
1. Season overview: total wickets, bowling average, economy, bowling strike rate.
2. Leaderboards: most wickets, best average, best economy, best bowling strike rate.
3. Full bowling statistics table.
4. Relevant visualizations: wickets distribution and wickets versus economy.

Default full-table sort is most wickets first.

## Matches

- Newest-first compact cards.
- Date, opponent, result, team score and overs, opponent score and overs.
- Filters: All, Wins, Losses, Ties, No Results.
- Control to reverse chronological order.
- Match detail route per match (owner-approved 2026-12-28): team totals, result and overs. No cross-season note is displayed (UI copy cleanup, 2026-12-28; see DECISIONS.md).
- No individual scorecard: the sources do not record player figures per match, so none are shown or inferred.
- Do not display or derive Home/Away from the excluded Notes column.

## Players

- Alphabetical grid, sorted by first name.
- Cards show photo or initials avatar and player name only.
- No search.
- Only players present in the selected season's data.
- Clicking opens the profile overlay.

## Player profile overlay

- Large, scrollable overlay.
- On mobile, nearly full-screen.
- Header, batting, bowling, fielding/catches, then supported charts.
- Headline stat boxes for key values; smaller boxes for remaining values.
- No giant spreadsheet-style table.
- Close returns to the same directory position.

## Player comparison

- Exactly two players, never the same player twice.
- Entry from the Players page and from each player profile. No navigation tab.
- Desktop: aligned columns with each statistic label between the two values.
- Mobile: stacked selectors; each row keeps the two values side by side.
- Swap and clear controls.
- Sections: Batting, Bowling, Fielding (Catches).
- Subtle favourable indicator when both values are valid and different; no overall winner; no charts.
- Equal, missing and incomparable values are not highlighted. Undefined bowling values are never treated as better.
- Duplicate names: numbered labels.
- Season switching re-resolves both players; a player absent from the new season clears their slot.

## Shared behavior

- Season selector applies globally.
- Theme selector applies globally.
- Tables sort by any sortable column.
- Clicking a sorted column again reverses direction.
- Missing values stay at the bottom.
- No search fields anywhere.
