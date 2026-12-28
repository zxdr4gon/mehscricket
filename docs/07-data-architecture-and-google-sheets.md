# 07 — Data Architecture and Google Sheets

## Architecture

Google Sheets is the source of truth. The website fetches published CSV files directly. No database or backend is expected at launch.

The six published CSV tabs:
- `Batting`
- `Bowling`
- `MatchHistory`
- `Batting 25-26`
- `Bowling 25-26`
- `MatchHistory 25-26`

The owner supplies the six published CSV URLs. Keep them in a single clearly documented configuration module. Do not scatter URLs throughout components.

## Season configuration

Each configured season maps to exactly three CSV sources:
- Batting
- Bowling
- MatchHistory

Default to the latest configured season. Adding a season requires publishing its three tabs and adding a season mapping/configuration entry. Explain this procedure clearly in the maintenance guide. Ordinary data edits within an already configured tab should not require code changes.

## CSV parsing

Use Papa Parse. Parsing must:
- Handle the specified header rows and leading blank rows.
- Handle spacer columns.
- Map only documented columns.
- Ignore the MatchHistory Notes column entirely.
- Avoid treating header rows and blank rows as data.
- Normalize whitespace carefully without changing meaningful names.
- Validate row shape and field types.
- Keep a malformed row from crashing the entire app.
- Report diagnostics in development without exposing technical details to visitors.

## Exact sheet layouts

### Batting
- Header row 3, columns B–O; data starts row 5.
- B Player
- C Matches
- D Innings
- E Runs
- F Balls
- G S/R
- H Ave
- I NO
- J 4s
- K 6s
- L 10s
- M HS
- N Catches
- O Photo URL

### Bowling
- Header row 2, columns B–K; data starts row 4.
- B Player
- C Matches
- D Innings
- E Wickets
- F Balls
- G Overs
- H Runs conceded
- I Economy
- J Ave
- K S/R

### MatchHistory
- Header row 2, columns C–J; data starts row 4.
- C Date
- D Opponent
- E Result
- F Score
- G Overs
- H Opp. Score
- I Opp. Overs
- J Notes — **must not be mapped or used**.

## Refresh lifecycle

- Fetch on app load for the selected season.
- Refresh every five minutes while the app is active.
- Include manual refresh.
- Show last successful update time.
- Validate the new dataset before replacing current data.
- If fetch or validation fails, keep the last successfully loaded dataset.
- Do not interrupt visitors with sudden data replacement while they are reading; apply refreshed data on next navigation or page refresh.
- Avoid unnecessary downloads when unchanged where practical.
- Browsers can throttle background activity. Do not promise precise refresh timing while backgrounded or closed.

## Public CSV privacy note

Published CSVs are public. The website must ignore Notes, but the raw published CSV can still be retrieved by anyone. The owner has accepted this. Do not add Notes to the app data model or UI.

## Data configuration and secrets

CSV URLs are public data endpoints and may be stored in client configuration. Never put private keys, credentials, or secrets in frontend code or the public repository.

## Validation and diagnostics

Validate:
- Required headers.
- Expected row counts and row shapes.
- Dates.
- Integer and decimal fields.
- Cricket overs notation.
- Scores.
- Photo URL shape.
- Duplicate or blank player names where relevant.

Validation should identify problems without inventing corrected values. The app should continue to display unaffected valid information.
