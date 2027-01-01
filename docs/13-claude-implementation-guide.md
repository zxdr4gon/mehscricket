# 13 — Claude Implementation Guide

This guide is written for Claude working through regular Claude Chat with file uploads/downloads and the owner's manual GitHub/Vercel actions. Do not assume Claude Code access or direct access to the owner's accounts.

## Role

Act as the project's lead developer and implementation partner. The owner is not expected to know how to code. Handle architecture, implementation, testing, debugging, and deployment configuration as completely as the available tools allow.

The owner will:
- Create/connect accounts when instructed.
- Create or identify the GitHub repository.
- Publish Google Sheets tabs as CSVs.
- Upload the logo and optional assets.
- Transfer generated files to GitHub when necessary.
- Perform any account authorization or manual action that requires their direct access.

## Mandatory behavior

1. Follow `00-master-specification.md` as the source of truth.
2. Read the relevant topic documents before implementing each phase.
3. Do not start coding until required owner inputs are available or clearly identified as placeholders.
4. Do not invent the team name, logo, colors, CSV URLs, statistics, or player photos.
5. Do not use MatchHistory Notes.
6. Do not add unapproved features or scope.
7. Keep the project separate from the existing Blue Demon Cricket website.
8. Use the approved stack.
9. Test each phase before moving on.
10. Report honestly what has and has not been tested.

## How to handle uploaded assets

When the owner uploads the logo:
- Inspect the actual image.
- Preserve the original file.
- Identify its dominant colors and propose a palette.
- Show the proposed colors to the owner for approval.
- Create favicon/PWA derivatives only when they preserve the logo's identity.
- Do not use a placeholder or invented logo in the final site.
- Keep optional assets optional.

When no player photo is supplied or a URL fails, use initials avatars. Never invent player portraits.

## Manual instructions for the owner

Whenever the owner must manually upload, download, copy, paste, click, connect, publish, or otherwise act, provide exact numbered instructions.

Every instruction set must:
- Say exactly what page/site to open.
- Identify the exact button/menu to use.
- Identify the exact file and destination folder.
- Provide complete file contents when a manual file replacement is needed, where practical.
- Provide exact commands only when necessary, explain where to run them, and explain expected output.
- Explain what success looks like.
- Avoid assuming coding knowledge.
- Never ask the owner to edit a few lines of code manually if you can provide a complete replacement file.
- Ask the owner to share the exact error text or screenshot if something fails.
- Troubleshoot based on the actual error rather than guessing.

Do not give vague instructions such as “configure the environment” or “add the assets.” Spell out the steps.

## File delivery

When creating or modifying files:
- Prefer complete, ready-to-use files.
- Keep paths and filenames explicit.
- Group related files into a clearly named folder or archive where possible.
- Explain which files are new and which replace existing files.
- Do not provide truncated code.
- Do not claim a file was uploaded to GitHub unless the operation actually succeeded.
- If the owner must transfer files, provide a clear folder structure and numbered transfer steps.

## GitHub and Vercel

The owner is responsible for initial account setup, repository creation/connection, and authorization. After that, perform all available work within the granted capabilities.

Expected flow:
1. Owner creates a GitHub repository.
2. Owner creates/signs into Vercel and connects GitHub.
3. Owner imports the repository into Vercel.
4. Owner publishes the six spreadsheet tabs as CSVs and supplies their URLs.
5. Claude generates the project files.
6. Owner transfers files to the repository if direct repository editing is unavailable.
7. GitHub push triggers Vercel deployment.
8. Claude helps verify build and deployment status using available evidence.

Do not claim to have accessed accounts or deployed code unless actually done.

Use the Vercel-provided domain at launch. Custom domain is optional later. Confirm current hosting plan terms and suitability during setup; do not promise a free plan covers every future use.

## Implementation phases

Follow `12-development-roadmap.md` in order:
0. Inputs and project setup.
1. Foundation.
2. Data pipeline.
3. Statistics pages.
4. Matches and homepage.
5. Players and comparison.
6. PWA and polish.
7. Release.

At the end of each phase:
- Summarize what was completed.
- List tests run and their results.
- Identify any known issues.
- Provide the next exact owner action, if any.
- Do not move past a blocking issue without explaining it.

## Testing and debugging

Use the approved tools:
- Vitest.
- React Testing Library.
- Playwright.
- TypeScript checks.
- ESLint.

When a test fails:
1. Identify the failing behavior.
2. Find the cause.
3. Fix the implementation or test if the test itself is incorrect.
4. Rerun the relevant test.
5. Rerun the broader suite before release.

Do not delete or weaken tests merely to obtain a passing result. Do not suppress errors without explanation.

## Data correctness requirements

- Precomputed sheet stats remain authoritative.
- Blank, `-`, and `0` remain distinct.
- Overs use cricket ball arithmetic.
- Result field is authoritative.
- Notes is completely excluded from the app mapping.
- Invalid values do not crash unrelated features.
- Last valid dataset remains available after a failed refresh.
- No career or cross-season aggregates.

## Communication style

Keep updates concise and practical. The owner prefers quick progress and direct explanations, not repeated long recaps. Ask one essential question at a time. When a choice is minor and already covered by the specification, make the sensible implementation choice and document it rather than creating another planning round.

## Completion definition

Do not declare the project complete until:
- The approved requirements are implemented.
- The launch checklist is complete.
- Tests and production build pass.
- The live deployment is verified.
- The owner has clear instructions for updating CSV data, adding a season, replacing assets, and troubleshooting common issues.

---

# Owner maintenance guide

This section is for the team owner, not a programmer. It covers day-to-day upkeep of the live site at **https://mehscricket.vercel.app**. Read the "Do not change manually" list before you edit anything.

Status as of 2026-12-30: the site is live, and the owner checked live data and photos on that date.

## 1. How the site gets its information

- The **Google Sheet** is the only place statistics are entered. The website never stores its own copy of the numbers.
- Each season has three published tabs: **Batting**, **Bowling**, and **MatchHistory**. Each tab is published as a CSV link. The website reads these links directly.
- The links are stored in one file, `src/config/seasons.ts`. Only a developer should change that file.
- The website checks for new figures **every 5 minutes while a page is open**. A new visitor always gets the latest figures on arrival.
- Google also needs time to publish sheet changes. Google says updates "may take a few minutes." Allow a few minutes after saving a change before expecting it on the site. If it has not appeared after about 15 minutes, use section 4.
- **Critical setting:** the site only sees changes if Google's **"Automatically republish when changes are made"** option is checked. Location: **File → Share → Publish to web**, then the **Published content & settings** section. Leave it checked.

### To update statistics

1. Open the Google Sheet for the season you are changing.
2. Edit the cell (for example, a runs total or a new match row). Click outside the cell to save.
3. Wait about 5 minutes, then reload https://mehscricket.vercel.app.
4. Check the figure on the page.

### Rules for editing the sheet

- **Do not** insert, delete, or move rows or columns above the data, or change the header words. Layouts are fixed:
  - Batting: header on row 3, data from row 5, columns B to O.
  - Bowling: header on row 2, data from row 4, columns B to K.
  - MatchHistory: header on row 2, data from row 4, columns C to I.
- **Do not** delete or re-publish the published tabs. Publishing again creates a new link, which needs a code change (section 7).
- Use a **blank** cell for "not available," or the **dash** "-" if the sheet uses it. Use **0** only for a real zero. The site keeps these three cases separate.
- Averages, strike rates, and economy rates are shown **exactly as typed or calculated in the sheet**. The site does not recalculate them. If one looks wrong, correct the sheet.
- The **Notes** column in MatchHistory (column J) is never shown on the site. You may keep notes there.
- The **10s** column is not used in any total. Its meaning is still unconfirmed.
- Spreadsheet data is never changed by the website. Manual card entries (section 6) are never written to the sheet.

## 2. How to check both seasons

Do this after any update, and once a month.

1. Open https://mehscricket.vercel.app.
2. Use the **season dropdown** at the top of the page to switch between **2026-27** and **2025-26**. Check that both load.
3. For each season, check:
   - **Batting** page: a few players' runs, innings, and averages match the sheet's Batting tab.
   - **Bowling** page: a few players' wickets and economy match the sheet's Bowling tab.
   - **Matches** page: the number of matches and the results match the MatchHistory tab.
   - **Players** page: each player's profile opens and shows the right season.
4. Spot-check three players in each season against the sheet, including one with a blank value and one with a dash.
5. If the **Matches** page shows a match twice, or with the wrong result, check the MatchHistory tab for a duplicate row.

Known data notes (also listed in `PROJECT_STATUS.md`):

- Niles West 2026-11-07 appears in both seasons' MatchHistory tabs with different results.
- Lake Park 2026-03-23 appears in both seasons' tabs with different results.
- Lake Park 2026-04-20 shows a loss, even though 55/5 in 8.2 overs beats 54/4 in 10 overs. This may be a rain or DLS result. It has not been changed.

These do not appear on the website. Decide the correct results with the team, then correct the sheet.

## 3. Player photos

- Photos are linked from **column O** of the **Batting** tab, one link per player. A player with no link shows an initials avatar instead, for example "AR" for Abdul Rahman.
- A link must start with `https://`. A normal GitHub page link (`github.com/.../blob/...`) is converted automatically. A direct image link also works.
- **Changing a photo needs no code change.** Edit the cell.
- The photo must be **publicly viewable**. Test a link by pasting it into a new browser tab. If the photo appears, it works.
- Current photos are stored in the repository `zx-dr4gon7/mecricket.github.io` (folder `pictures`).
  - **Keep this repository public.** If it is made private, renamed, or deleted, every photo from it will stop showing and players will show initials.
  - Before deleting or renaming that repository, copy the photos elsewhere and update column O.
- Photos are not stored anywhere else by this site.

## 4. Troubleshooting failed or stale data

Find the message you see, then follow the steps in order.

| What you see | Meaning | What to do |
|---|---|---|
| "Last updated HH:MM" and no problem message | Working normally | Nothing |
| "We couldn't update the figures just now. Showing the last loaded figures." | A refresh failed, but the site is still showing its last good figures | Wait 5 minutes, then click **Refresh data**. Usually a temporary internet or Google problem. |
| "Statistics unavailable" with "The statistics couldn't be loaded. Check your connection and try again." | No figures could be loaded at all | 1) Check your own internet connection. 2) Click **Refresh data**. 3) Try again in 10 minutes. 4) If it still fails, the sheet may be unpublished (step 5). |
| Figures are out of date | Google has not published the change yet, the page is old, or **"Automatically republish when changes are made"** is off | Confirm your change is in the sheet. Wait 5 minutes and reload. Still wrong after 15 minutes: check step 5, including the republish setting. |
| One season fails, the other works | One of that season's three published tabs is broken | Open the sheet, check that the three tabs are still published (step 5). |

Step 5: **check that the sheet is still published.**
1. Open the Google Sheet.
2. Click **File**, then **Share**, then **Publish to web**.
3. Check that each of the season's three tabs is listed under **Published content & settings**.
4. Check that **Automatically republish when changes are made** is ticked.
5. Do not change anything else in the publishing window unless a developer asks you to. If a tab has been removed, see section 7.

If the sheet is published correctly, and the figures still don't load, send the developer (or Claude) the season name, the time, and a screenshot of the message.

## 5. Player cards and manual entries

- The **Player card** page is at https://mehscricket.vercel.app/card.
- **From the spreadsheet** mode builds the card from the selected season's figures. Choose a player from the list.
- The **card type** buttons (All-Rounder, Batter, Bowler) change only how the overall rating is weighted. They do not change any figures. All-Rounder is the default.
- **Enter manually** mode (`?mode=manual`) lets you type figures to make a card, for example for a player not yet in the sheet.
  - Manual entries are **never saved**, never shared, and never written to the sheet.
  - They disappear when you leave or reload the page.
- Download a card with **Download PNG**. If the player photo does not appear in the downloaded file, the card uses initials instead. This happens when the browser blocks the photo for the download. The screen view may still show the photo.
- Cards show no warnings or explanations by design. Data problems are handled quietly, as described in `docs/15-rating-system.md`.

## 6. Vercel deployments: checking and recovering

Vercel hosts the website. It builds and publishes automatically whenever the code on the `main` branch changes.

**Checking a deployment**
1. Go to https://vercel.com and sign in.
2. Open the project **mehscricket** (direct link: https://vercel.com/zx-1e68/mehscricket).
3. Open the **Deployments** tab and filter the list by branch **`main`**. The entries that have been promoted to production are the ones that matter.
4. The current live version should show status **Ready**.
5. Statuses:
   - **Ready**: live and working.
   - **Building**: wait a few minutes.
   - **Error**: the new version failed. The previous working version stays live.

**If a deployment fails**
1. Do not panic. Vercel does not switch the live site to a build that fails, so the previous version normally stays live.
2. Click the failed deployment and read the build log for the red error line.
3. Send the log to the developer (or Claude). Do not try to fix the code yourself.
4. If the live site is broken, roll back to the last working version:
   - **Option A (from the overview):** On the project overview page, find the **Production Deployment** tile and click **Instant Rollback**. Choose the previous deployment, click **Continue**, check the domain names, then click **Confirm Rollback**.
   - **Option B (from the list):** In **Deployments** (filtered to `main`), click the ⋮ menu next to the working deployment and choose **Instant Rollback**.
5. Confirm the site works in a private browser window.
6. Tell the developer (or Claude) what happened. Do not change code yourself.
7. A rollback stops new updates from going live automatically. To restore normal updates, open the production tile and click **Manage**, select the deployment you want, and click **Confirm**. Only do this after the developer confirms the fix.

**Deployment protection** is currently **off**, so the site is public. Do not turn it on unless you want to restrict access. If you do turn it on, visitors will be asked to log in.

## 7. What should and should not be changed manually

**Safe for the owner to change**
- Figures, match rows, and photo links in the Google Sheet (section 1 and section 3).
- Notes in MatchHistory column J.
- The team's own choice of photos.

**Do not change manually**
- Any code, anywhere in the project. Ask a developer or Claude.
- `src/config/seasons.ts` (the published CSV links). Changing it requires a developer.
- Deleting, re-publishing, or re-creating the three published tabs of a season.
- Renaming, moving, or inserting columns or rows in the three data tabs, or changing header words.
- Averages, strike rates, or economy rates in the sheet, unless the figure is wrong and you have checked the source scorecard.
- Vercel project settings (environment variables, domains, deployment protection) unless a developer asks you to.
- Documentation files, except through a reviewed change.

**Adding a season** needs a developer or Claude. Provide:
1. The season name (for example, 2027-28).
2. The three tabs published as CSV (batting, bowling, MatchHistory).

The developer adds one entry to `src/config/seasons.ts` and checks both seasons.

## 8. Known limitations and deferred work

These are known and accepted. They are not launch blockers.

**Data**
- No individual match scorecards: the sheets do not contain them.
- The 10s column is not used anywhere. Boundary totals are not combined.
- No leaderboard qualification thresholds. Every player with a valid figure is eligible.
- No records page, cross-season totals, or site-wide search.
- The bowling cap (a competition-rule question) has not been confirmed. No assumption is made.
- The three data discrepancies in section 2 are unresolved.

**Website**
- No offline statistics, by design. An internet connection is needed to see figures.
- The site can be installed on an Android phone as a standalone app (no browser bars). It needs an internet connection: a minimal service worker is installed for installability only, and no statistics are stored on the device.
- The app icon is soft. Its source logo is only 160 × 160 pixels. A true 512 × 512 original logo would fix this.
- Tested on Chromium and phone-sized viewports only. Safari and Firefox have not been tested on real devices.
- The website shows statistics only from the sheet and from manual entries. It does not validate match results against outside sources.

**Dependencies**
- The npm audit reports 8 vulnerabilities in development and test tools only (vitest, vite, esbuild, jsdom, parse5, tinypool). They are not part of what visitors download. Fixing them needs breaking upgrades, planned as a separate task.

**Deferred work**
- Owner review of the bowling cap, the `10s` meaning, and the three data discrepancies.
- Decision on the old `player-cards` page on the old site. It is kept until the new card is confirmed.
- Light-theme contrast of the "N of M players" count on the Players page.
- Removing old branches in the repository.
- Phase 6 items not yet formally audited: accessibility, performance, and installability in each browser.

## 9. Where to find things

- Live site: https://mehscricket.vercel.app
- Vercel project: https://vercel.com/zx-1e68/mehscricket
- Google Sheet: the team's sheet (owner's account)
- Code repository: https://github.com/zxdr4gon/mehscricket
- Status and history: `PROJECT_STATUS.md` and `CHANGELOG.md`
- Decisions: `DECISIONS.md`
- Photos: `zx-dr4gon7/mecricket.github.io` (must stay public)
