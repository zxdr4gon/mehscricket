# 00 — Master Specification

**Status:** Approved planning baseline  
**Product:** Single-team cricket statistics platform  
**Source of truth:** This document, supported by the topic documents in this folder.

## 1. Product summary

Build a polished, public, read-only cricket statistics website for one existing team. The product is analytics-first: it should make team performance, player statistics, and match history easy to explore without feeling like a spreadsheet.

The website must use the team's existing identity: official team name, existing logo, and team colors. The visual direction is **Midnight Analytics**: restrained, premium sports analytics, clear and practical rather than futuristic or AI-themed.

This is a new standalone project. Do not reuse, replace, or remove features from the existing Blue Demon Cricket website.

## 2. Goals

- Present accurate season-specific batting, bowling, fielding, player, and match information.
- Make leaderboards and comparisons easy to understand.
- Use charts only when they communicate something useful.
- Work well on desktop, tablet, and mobile.
- Be installable as a PWA where supported.
- Update from published Google Sheets CSVs without manual CSV uploads for ordinary data changes.
- Keep the implementation maintainable and understandable.

## 3. Non-goals

- Multiple teams, public team creation, SaaS subscriptions, or tenant management.
- Visitor accounts, authentication, comments, editing, or user-generated content.
- A database or backend unless a real technical requirement is demonstrated and approved.
- Native iOS or Android applications at launch.
- Offline access to statistics or offline data caching.
- Individual player match scorecards, since the source data does not contain them.
- Career aggregates, all-time records, season-by-season progression, or cross-season combined statistics.
- A dedicated Records page.
- Search bars, global search, Ctrl+K, table search, or opponent search.
- Using MatchHistory column J (`Notes`) for any website feature.

## 4. Information architecture

Primary navigation:
- Home
- Batting
- Bowling
- Matches
- Players

No Records page. No separate Fielding page. Catches appear in relevant player, comparison, and batting-table contexts where supplied.

The global header includes:
- Existing team logo and team name.
- Season selector.
- Dark/light theme toggle.
- Primary navigation.

The homepage uses a team hero, season overview, top run scorers, top wicket takers, recent matches, and season records. The hero is a substantial navy band, revised by the owner on 2026-12-28 (see DECISIONS.md); it must not hide the data below the fold on phones.

## 5. Visual direction

- Deep navy, near-black, and charcoal foundation.
- Navy-blue accent informed by the actual team palette (proposed palette pending owner approval; see docs/03).
- Crisp, readable typography and strong information hierarchy.
- Precise spacing and restrained transitions.
- Dark theme is the default.
- Light theme must be deliberately designed, not produced by simply inverting colors.
- Theme preference persists between visits.
- Revised 2026-12-28 by owner request: navy gradient hero bands, a translucent (glass) header and phone tab bar, and a blurred modal backdrop are allowed. Still avoid glowing borders, decorative gradients on data, generic AI-dashboard styling, and decorative animation.
- Existing team branding must remain recognizable. Do not redraw or replace the logo with an invented mark.

## 6. Seasons

- The season selector defaults to the latest configured season.
- Only configured seasons are shown.
- Changing the season updates all season-dependent content, including homepage analytics, leaderboards, tables, match history, player directory, player profiles, and comparisons.
- Player statistics always reflect the selected season only.
- The selected season persists across navigation and visits.
- No cross-season aggregates or career statistics.
- Adding a new season means publishing its three CSV tabs and adding the season's CSV mapping/configuration. Do not promise that a completely new season can be discovered automatically unless the implementation proves that reliably.

## 7. Data authority and integrity

Google Sheets is the source of truth. The website consumes published CSVs.

Precomputed spreadsheet statistics are authoritative. The website must not silently recalculate and replace supplied batting average, strike rate, bowling average, economy, or bowling strike rate. It may validate values and report suspicious inconsistencies for debugging, but displayed values must remain faithful to the sheet.

Data meanings:
- Blank means unavailable.
- `-` means not applicable or unavailable for that statistic.
- `0` means an actual zero.
- Invalid or malformed values must be handled safely and must not crash the site.
- Undefined values display as `-`, never `NaN`, `undefined`, or misleading zeroes.
- A player with zero wickets must not receive a fabricated bowling average of `0.00`.
- Do not fabricate missing statistics.

Player photos come from the batting sheet's Photo URL field. If no photo exists or the image fails, show a designed circular or rounded avatar with the player's initials. Do not use a random stock photo.

## 8. Google Sheets / CSV contract

Spreadsheet name: `Stats | 2026-27*`

Six published tabs:
- `Batting`
- `Bowling`
- `MatchHistory`
- `Batting 25-26`
- `Bowling 25-26`
- `MatchHistory 25-26`

Publish all six tabs directly as CSVs. The owner will provide the published CSV URLs. The app must fetch them directly; no manual CSV upload process for normal updates.

### Batting tabs
- Column A: blank spacer.
- Header row: row 3, columns B–O.
- Row 4: blank.
- Data starts row 5.
- B Player (text)
- C Matches (integer)
- D Innings (integer)
- E Runs (integer)
- F Balls (integer)
- G S/R (decimal, 2 places)
- H Ave (decimal, 2 places, or `-` if not out in all innings)
- I NO (integer)
- J 4s (integer; may be blank if none)
- K 6s (integer; may be blank if none)
- L 10s (integer; may be blank if none)
- M HS (integer; may be blank if none)
- N Catches (integer)
- O Photo URL (URL or blank)

### Bowling tabs
- Column A: blank spacer.
- Header row: row 2, columns B–K.
- Row 3: blank.
- Data starts row 4.
- B Player
- C Matches
- D Innings (blank if did not bowl)
- E Wickets (blank if did not bowl)
- F Balls (blank if did not bowl)
- G Overs (cricket notation `X.Y`, e.g. `6.2` means 6 overs and 2 balls; `-` if none)
- H Runs conceded
- I Economy (2 decimals or `-`)
- J Ave (2 decimals or `-` if zero wickets/none)
- K S/R (2 decimals or `-` if zero wickets/none)

### MatchHistory tabs
- Columns A and B: blank.
- Header row: row 2, columns C–J.
- Row 3: blank.
- Data starts row 4.
- C Date (`YYYY-MM-DD`)
- D Opponent
- E Result (`WON`, `LOST`; future values may include `TIED`, `NO RESULT`)
- F Score (text such as `60/3`)
- G Overs (cricket notation such as `10` or `9.2`)
- H Opp. Score (text such as `54/9`)
- I Opp. Overs (cricket notation)
- J Notes (example values may say Home/Away)

**Critical Notes rule:** Column J is not part of the website data model. Do not map, interpret, display, search, filter, or otherwise use it. The published CSV may contain the column, but the parser must ignore it.

### Header and row handling
The parser must tolerate the specified leading blank rows and spacer columns. It must identify fields using the documented header rows and/or a carefully tested fixed-column mapping. It must not accidentally treat header or blank rows as player/match records.

## 9. Match and cricket logic

- Match feed is newest first by default.
- Match result is authoritative. Display `WON` as `WIN`, `LOST` as `LOSS`, `TIED` as `TIE`, and `NO RESULT` as `NO RESULT`.
- Do not infer or overwrite the result from scores.
- Match cards show date, opponent, result, both scores and overs, and home/away only if that information is available through an approved field. The current example uses Notes for Home/Away, but Notes is explicitly excluded; therefore do not derive home/away from Notes. Omit home/away unless a separate approved source field is added later.
- Filters: All, Wins, Losses, Ties, No Results.
- User can reverse chronological order.
- No match detail page or scorecard interaction.
- Overs are cricket notation, not decimal values. `6.2` means 6 overs and 2 balls, or 38 legal balls. Do not interpret `6.2` as 6.2 decimal overs.
- Sort overs using actual ball count.
- Keep original display notation consistent. Prefer `6` for whole overs and `6.2` for six overs and two balls; do not invent `.0` unless the source explicitly supplies it.
- Scores are text in runs/wickets format, such as `60/3`.
- Parse the runs component for runs charts and opponent wickets component for wickets-taken charts.
- Malformed scores should exclude only the affected value from the affected chart. They must not break match cards or the whole application.
- Match overs display the source cricket notation.

## 10. Homepage

Homepage content:
- Compact team identity header.
- Selected-season snapshot.
- Four analytics charts:
  1. Runs scored per match, chronological.
  2. Wickets taken per match, derived from opponent score.
  3. Match results distribution donut: wins, losses, ties, no results.
  4. Runs scored versus runs conceded by match.
- Recent matches.
- Player highlights.

Charts update with the selected season. Invalid/missing scores are excluded only from the affected chart. Charts with insufficient data are hidden rather than drawn with fabricated or misleading graphics (UI copy cleanup, 2026-12-28).

## 11. Batting and Bowling

Both pages follow this order:
1. Season overview.
2. Leaderboards.
3. Full statistics table.

### Batting overview
- Total runs.
- Batting average.
- Strike rate.
- Highest score.

### Batting leaderboards
- Most runs.
- Best average.
- Best strike rate.
- Most boundaries.

### Batting table
Show all available batting statistics. Default sort: most runs first.

### Bowling overview
- Total wickets.
- Bowling average.
- Economy.
- Bowling strike rate.

### Bowling leaderboards
- Most wickets.
- Best bowling average.
- Best economy.
- Best bowling strike rate.

### Bowling table
Show all available bowling statistics. Default sort: most wickets first.

### Qualification
No minimum qualification thresholds at launch. All players are eligible for applicable leaderboards. Keep the architecture configurable so thresholds can be added later, but leave them unset.

### Sorting
- Clicking any sortable column sorts by that column.
- Clicking the same header again reverses sort direction.
- Missing values remain at the bottom in either direction.
- Each leaderboard uses the appropriate default ordering.
- Direction-aware comparison: higher is better for runs, batting average, batting strike rate, highest score, boundaries, wickets, and catches; lower is better for bowling average, economy, and bowling strike rate.

### Visualizations
- Batting: runs distribution; runs versus strike rate.
- Bowling: wickets distribution; wickets versus economy.
- Use only when there is enough valid data to make the chart meaningful.

## 12. Players and profiles

### Directory
- Alphabetical grid, sorted by first name.
- Cards show player photo when available and player name only; no stat clutter.
- No search bar.
- Only players present in the selected season's data appear.
- On mobile, grid adapts to screen width.

### Profile interaction
- Clicking a player card opens a large scrollable overlay/modal, not a separate route/page.
- Closing it returns the user to the same directory position.
- On mobile, it is nearly full-screen.
- Player identity is based on player name; profile URL/identity should remain consistent across seasons where the player appears.
- Statistics change with the selected season.

### Profile contents
1. Header: photo/avatar, player name, team identity.
2. Batting section.
3. Bowling section.
4. Fielding section (currently catches).
5. Relevant charts/visualizations near the bottom, only when supported by data.

Use large headline stat boxes for key values (for example runs, wickets, batting average, economy), smaller boxes for other stats, and clear section separation. Do not turn the profile into one giant table.

If a player has no batting or bowling statistics, show `-` for unavailable values. Do not invent zeroes or derived averages.

### Avatar fallback
If the Photo URL is blank, invalid, inaccessible, or the image fails to load, show the player's initials in a consistent designed avatar. Derive initials from the player's name (normally first and last initials; use the first two letters for a single-word name). Use the same fallback consistently in cards, profile overlays, and comparison UI. Do not use generic stock images.

## 13. Player comparison

- Compare exactly two players, side by side. The same player cannot occupy both slots.
- Entry points: a "Compare" link on the Players page and a compare action on each player profile. There is no separate navigation tab.
- Route: `/compare` with the two players in the URL (`?a=<player key>&b=<player key>`), so comparisons are shareable and survive reloads.
- Either player can be changed at any time. A swap control exchanges the two players, and a clear control empties one or both slots.
- Duplicate names are shown with plain numbered labels ("Ali", "Ali 2"), with no explanatory text.
- Reuse the existing player photo, with the initials fallback.
- Desktop: two aligned player columns with the statistic label between the values of each row.
- Mobile: the two selectors stack, and each statistic row keeps its two values side by side with the label between them.
- Sections, in order: Batting, Bowling, Fielding (Catches only). Fielding is never merged into Batting.
- Batting statistics: Matches, Innings, Runs, Balls, Strike rate, Average, Not outs, Highest score, Fours, Sixes.
- Bowling statistics: Matches, Innings, Wickets, Overs, Runs conceded, Economy, Average, Strike rate.
- The 10s column is excluded until its meaning is confirmed. Boundaries are never combined.
- Matches and Innings are always visible, so small samples are clear.
- Values are the spreadsheet's supplied figures. Averages, strike rates and economy are never recalculated.
- Favourable-value indicator: subtle, applied only when both values are valid, numeric and different. Higher is better for Runs, Batting average, Batting strike rate, Highest score, Fours, Sixes, Catches and Wickets. Lower is better for Bowling average, Economy and Bowling strike rate.
- No indicator for volume or neutral statistics: Matches, Innings, Balls, Overs, Runs conceded, Not outs.
- Equal values are neutral. Missing ("-"), blank, or invalid values are never highlighted and never treated as zero. A genuine zero is compared normally.
- A bowling average or strike rate with zero wickets is shown as "-", following the profile rule.
- An empty comparison slot shows its selector prompt and no values; dashes are not shown down an empty column.
- No overall winner or score is shown.
- No charts in this version.
- Season: comparisons use the globally selected season only. When the season changes, each selected player is looked up in the new season. A player who does not exist there clears that slot back to its empty selector.
- No cross-season comparison or career totals.

## 14. Matches page

- Compact, polished chronological cards, newest first.
- Each card: date, opponent, result, both scores, both overs.
- No detail page or scorecard.
- Filters: All, Wins, Losses, Ties, No Results.
- Option to reverse chronological order.
- Do not use MatchHistory Notes.
- Empty state when no match records exist.

## 15. Refresh behavior

- Refresh published CSVs every five minutes while the app is active.
- Refresh quietly; never interrupt the visitor.
- Apply new data on next navigation or page refresh, not in a way that unexpectedly changes the content while someone is reading.
- Show a “Last updated” timestamp.
- Include a manual refresh option.
- Retain the last successfully loaded dataset if a fetch fails.
- Validate new data before replacing the currently displayed dataset.
- Avoid repeated downloads when data has not changed where practical.
- Browsers may throttle background tabs or closed apps. Do not promise exact five-minute updates when the site is minimized or closed.

## 16. PWA and mobile

- One React project serves desktop, mobile web, and installable PWA.
- Include app name, icons, manifest, and app-like launch experience.
- No separate native app at launch.
- Internet is required to retrieve statistics.
- Do not provide offline statistics, offline CSV caching, or an offline data fallback.
- A service worker may cache only the minimum static application shell/assets required for installability, if needed. It must not cache statistics or create an offline browsing experience.
- Minimal browser storage may be used for theme and selected-season preferences.
- No login/account storage and no tracking cookies.
- PWA installation is best-effort where browser/platform support allows it.

## 17. Technical stack

Approved:
- React
- TypeScript
- Vite
- Custom CSS (not Tailwind)
- Recharts
- Papa Parse
- Lucide icons

Testing:
- Vitest for cricket logic and data handling.
- React Testing Library for components and interactions.
- Playwright for end-to-end browser testing.
- TypeScript checks.
- ESLint.

Avoid Next.js, a database, unnecessary backend services, and heavy animation libraries unless a concrete need is demonstrated and approved.

## 18. Hosting and deployment

- GitHub repository for source control.
- Vercel for hosting and automatic deployments.
- The owner creates/connects the accounts and repository, publishes the CSVs, and transfers files Claude generates.
- The live site uses the Vercel-provided address initially. A custom domain is optional later.
- Changes pushed to GitHub trigger a Vercel deployment.
- Claude must verify deployment status and troubleshoot build/deployment errors.
- Do not assume the owner can manually edit code. Provide full replacement files where practical.

Vercel is the selected host, but do not promise that every future usage pattern is covered by a free tier. Confirm current plan terms and suitability during setup.

## 19. Performance, compatibility, accessibility

Performance:
- Aim for initial loading under three seconds on a decent connection, as a target rather than an absolute guarantee.
- Lightweight bundle and dependencies.
- Fetch only required CSVs.
- Avoid redundant CSV downloads and unnecessary rerenders.
- Compress/resize images and lazy-load where appropriate.
- Charts must remain efficient as datasets grow.
- Smooth mobile scrolling and interactions.
- Avoid excessive animation.

Browser coverage:
- Windows: latest stable Chrome, Edge, Firefox.
- macOS: latest stable Safari and Chrome.
- Android: latest stable Chrome.
- iPhone/iPad: latest stable Safari.
- Do not target Internet Explorer or obsolete browsers.
- Test responsive behavior at common screen sizes.
- PWA installation where supported.

Accessibility:
- Keyboard navigation.
- Visible focus indicators.
- Readable contrast in both themes.
- Accessible labels for controls and meaningful chart summaries/alternatives.
- Respect reduced-motion preferences.
- Semantic headings and controls.

Table experience:
- Sticky headers where useful.
- Readable cell formatting and clear sort state.
- Horizontal scrolling on narrow screens when a table cannot reasonably reflow.
- Do not hide important statistics without a way to access them.

## 20. Error and empty states

- Friendly, concise error messages with retry where appropriate.
- Retain last successfully loaded data after refresh failures.
- Distinguish unavailable data from actual zero.
- Missing photos use initials avatars.
- Empty match history shows a short empty-state message. Insufficient chart data hides the chart (UI copy cleanup, 2026-12-28).
- One malformed row/value must not crash unrelated pages.
- Do not expose stack traces or implementation details to visitors.

## 21. Privacy and security

- Public read-only website.
- No visitor accounts or authentication.
- No visitor ability to change spreadsheet data.
- No database containing personal information.
- HTTPS.
- No unnecessary tracking or analytics scripts.
- No API keys, private credentials, or service secrets in client code or public repository.
- Published CSVs are publicly accessible by design.
- Notes are ignored by the site, but the published CSV itself can still be retrieved by anyone. The owner accepts this arrangement.

## 22. Footer

Use a compact footer with team identity and restrained supporting information. Include data source/last-updated information where useful, without duplicating the entire header or cluttering the page.

## 23. Development and launch requirements

Claude must build in phases, validate each phase, and fix issues before moving forward. Do not attempt a giant untested implementation.

The project is not complete until:
- All required pages and interactions work.
- Both themes are polished.
- Season switching updates all relevant content.
- CSV parsing and refresh behavior are reliable.
- Cricket overs and score parsing are correct.
- All required tests pass.
- TypeScript and lint checks pass.
- Desktop/mobile layouts are checked.
- PWA behavior is checked on supported platforms.
- Production deployment succeeds.
- The owner receives clear setup, deployment, publishing, and maintenance instructions.

## 24. Decision register

All items below are approved:
- Single-team public analytics platform; no accounts.
- Existing team identity; Midnight Analytics design.
- Dark default and designed light theme.
- Five primary pages: Home, Batting, Bowling, Matches, Players.
- Selected-season-only statistics; no career/cross-season aggregates.
- Player profile overlay and alphabetical directory; no search.
- Batting/Bowling overview, leaderboards, full tables, sorting, and charts.
- Two-player comparison.
- Match cards and result filters; no individual scorecards.
- MatchHistory Notes excluded.
- Published Google Sheets CSVs as source of truth; five-minute active refresh.
- Installable PWA; no offline statistics.
- GitHub + Vercel; Vercel URL initially; automatic deployments.
- React + TypeScript + Vite + custom CSS + Recharts + Papa Parse + Lucide.
- Vitest, React Testing Library, Playwright, TypeScript checks, ESLint.
- Performance and browser support requirements.
- Sticky table headers where useful.
- Initials avatar if a player photo is missing or fails.
- Friendly error/empty states, accessibility, compact footer, phased workflow, and documented launch checklist.

## 25. Owner-provided items still required

Do not fabricate these:
- Official team name and any preferred display format.
- Existing logo file.
- Official color codes, if known.
- Published CSV URLs for all six tabs.
- GitHub repository URL/name.
- Vercel account/project connection.
- Optional player photos or other assets.
- Confirmation of any desired custom domain later (not needed for launch).
