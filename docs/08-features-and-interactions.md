# 08 — Features and Interactions

## Global controls

### Season selector
- Shows only configured seasons.
- Defaults to latest.
- Updates every season-dependent component.
- Persists preference.
- Does not create cross-season aggregates.

### Theme toggle
- Dark default.
- Designed light theme.
- Persists preference.
- Charts and overlays must follow the active theme.

## Tables
- Sort any sortable column.
- Clicking a column header sorts by it.
- Clicking the same header again reverses direction.
- Missing values stay at bottom in both directions.
- Default batting order: most runs.
- Default bowling order: most wickets.
- Sticky headers where useful.
- On narrow screens, allow horizontal scrolling rather than destroying column readability.
- Show a clear sort indicator and accessible state.
- No search field.

## Leaderboards
- No qualification threshold at launch.
- Each leaderboard sorts by its relevant metric.
- Direction must match cricket/statistical meaning.

## Player directory and profile
- Alphabetical grid.
- No search.
- Click opens modal/overlay.
- Closing restores prior directory position.
- Initials avatar for missing/broken photo.

## Player comparison
- Exactly two players; the same player cannot fill both slots.
- Both selections editable; swap and clear controls.
- Entry from the Players page and from each profile.
- Selected-season stats only. A player absent from a new season clears their slot.
- Subtle better-value indicator only when both values are valid and different; equal, missing and incomparable values unhighlighted.
- No overall winner and no charts.
- Duplicate names: numbered labels.

## Match filters
- All
- Wins
- Losses
- Ties
- No Results

Newest first by default, with reverse chronological option.

## Charts
- Tooltips show exact values.
- Responsive sizing.
- No excessive animation.
- Accessible labels or explanatory summaries.
- Do not draw misleading charts from incomplete data.

## Refresh
- Five-minute active refresh target.
- Manual refresh.
- Last-updated timestamp.
- No interruption while browsing.
- Retain last successful dataset on failure.

## Errors
- Friendly explanation and retry where appropriate.
- No stack traces shown to visitors.
- A failed photo should become initials avatar.
- A malformed statistic should not break unrelated content.
