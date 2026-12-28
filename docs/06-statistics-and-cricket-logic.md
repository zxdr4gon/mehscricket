# 06 — Statistics and Cricket Logic

## Source authority

Precomputed spreadsheet values are authoritative. Display the supplied batting average, strike rate, bowling average, economy, and bowling strike rate as provided. Do not silently recalculate or overwrite them.

The app may validate values and surface diagnostics during development. Validation must not silently change authoritative source values.

## Missing-value semantics

| Input | Meaning | Display |
|---|---|---|
| Blank | Unavailable | `-` |
| `-` | Not applicable/unavailable | `-` |
| `0` | Actual zero | `0` |
| Invalid | Malformed/unusable | Safe fallback, normally `-` |

Never show `NaN`, `undefined`, or a fabricated rate.

## Overs

Cricket overs are written as `overs.balls`, not decimal overs.
- `6.2` = 6 overs and 2 balls = 38 balls.
- `10` = 10 overs = 60 balls.
- Convert to total balls for comparisons/sorting.
- Convert back to cricket notation for display.
- Do not use ordinary decimal arithmetic for overs.
- Preserve source notation where valid. Prefer `6` for a whole over and `6.2` for six overs and two balls; do not append `.0` unless present in source.

Add validation for invalid ball components. A balls digit of 6 or more is invalid in standard cricket over notation and must not be silently normalized.

## Score parsing

Scores are text in runs/wickets format, such as `60/3`.
- Parse runs and wickets independently.
- Team runs support runs-per-match and runs-scored charts.
- Opponent wickets support wickets-taken charts.
- Opponent runs support runs-conceded comparison charts.
- If one part is malformed, exclude the affected metric only.
- A malformed score must not crash the match card or unrelated data.

## Match result

The Result field is authoritative:
- `WON` → `WIN`
- `LOST` → `LOSS`
- `TIED` → `TIE`
- `NO RESULT` → `NO RESULT`

Do not infer result from score totals or overwrite the spreadsheet value.

## Leaderboard direction

Higher is better:
- Runs
- Batting average
- Batting strike rate
- Highest score
- Boundaries
- Wickets
- Catches

Lower is better:
- Bowling average
- Economy
- Bowling strike rate

Missing values remain at the bottom regardless of sort direction. Equal values are neutral in comparison. Undefined values are incomparable.

## Boundaries

Most boundaries means the sum of supplied 4s, 6s, and 10s columns, if these columns represent distinct scoring categories in the source. Confirm their meaning from the actual sheet before calculating the combined total. Do not assume the 10s field means ten-run boundaries if the sheet uses another convention. Until verified, show the supplied columns separately and do not fabricate a combined metric.

## Qualification

No leaderboard minimums at launch. All players with applicable values are eligible. Keep the code configurable for future qualification rules, but do not activate thresholds.

## Charts

Only plot valid values. Insufficient or invalid data should produce a clear empty/insufficient-data state, not a misleading chart.
