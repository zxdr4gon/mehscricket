# Blue Demon Cricket Statistics

The public statistics website for **Blue Demon Cricket**. It shows season batting and bowling statistics, match results, player profiles, player comparisons, and shareable player cards, all built from the team's own Google Sheet.

- **Live site:** https://mehscricket.vercel.app
- **Repository:** https://github.com/zxdr4gon/mehscricket
- **Hosting:** Vercel (automatic deployment from `main`)

The site is public and read-only. There are no visitor accounts, and the Google Sheet is the only source of statistics.

---

## Contents

1. [What the site does](#what-the-site-does)
2. [Seasons and data](#seasons-and-data)
3. [Cricket rules the site follows](#cricket-rules-the-site-follows)
4. [Player cards and ratings](#player-cards-and-ratings)
5. [Player photos](#player-photos)
6. [Installing as an app](#installing-as-an-app)
7. [Technology](#technology)
8. [Project structure](#project-structure)
9. [Running it on your computer](#running-it-on-your-computer)
10. [Testing](#testing)
11. [Deployment](#deployment)
12. [Maintenance](#maintenance)
13. [Working on the project](#working-on-the-project)
14. [Documentation](#documentation)
15. [Known limitations](#known-limitations)
16. [Security and privacy](#security-and-privacy)
17. [Licence](#licence)

---

## What the site does

| Page | Address | What it shows |
|---|---|---|
| Home | `/` | Summary tiles and four charts for the selected season |
| Batting | `/batting` | Season overview, leaders, full sortable table, and charts |
| Bowling | `/bowling` | Season overview, leaders, full sortable table, and charts |
| Matches | `/matches` | Match cards with result labels, filters, and a reverse-order control; each match opens to its team totals |
| Players | `/players` | Searchable, sortable player directory; each player opens a profile with batting, bowling, and catches |
| Compare | `/compare` | Side-by-side comparison of two players for the selected season |
| Player card | `/card` | Shareable card for any player, with PNG download (see [Player cards and ratings](#player-cards-and-ratings)) |

Common behaviour across the site:

- **Season selector** at the top of the page. Every page updates when you change it.
- **Light and dark themes**, remembered on your device.
- **Sortable tables.** Tables scroll sideways on phones, and the Player column stays fixed on the left.
- **Friendly messages** when data is loading or cannot be loaded.
- **Quiet refresh.** Figures update in the background about every 5 minutes.

---

## Seasons and data

### Where the numbers come from

Every statistic on the site comes from the team's **Google Sheet**. The sheet is published to the web as CSV files, and the site reads those files directly. The site does not store its own copy of the statistics.

Each season has three published tabs:

| Tab | Purpose |
|---|---|
| Batting | Player batting figures (columns B to O) |
| Bowling | Player bowling figures (columns B to K) |
| MatchHistory | Match results and team totals (columns C to I) |

The published links are configured in `src/config/seasons.ts`. The first season in that list is the default.

### Seasons currently configured

- **2026-27** (default)
- **2025-26**

### How updates reach the site

1. The owner edits the Google Sheet.
2. Google republishes the tab, if **"Automatically republish when changes are made"** is ticked in the sheet's publish settings. This setting must stay on.
3. The site checks for new figures about every 5 minutes while a page is open. A new visitor always gets the latest figures.

### When a refresh fails

The site keeps the last good figures on screen and shows a short message. It does not blank the page because of a temporary problem. If no figures have loaded yet, the page shows a "statistics couldn't be loaded" message and a button to try again. Requests time out after 15 seconds.

For step-by-step data maintenance, see [`docs/13-claude-implementation-guide.md`](docs/13-claude-implementation-guide.md) (owner maintenance guide).

---

## Cricket rules the site follows

These rules are part of the approved specification (`docs/06-statistics-and-cricket-logic.md`).

- **Blank, dash, zero, and invalid are different.** A blank or `-` means "not available." A `0` is a real zero. Invalid values are shown as unavailable and never guessed.
- **Spreadsheet averages, strike rates, and economy rates are authoritative.** The site displays them exactly as the sheet provides them. It does not recalculate them.
- **Notes are never used.** The MatchHistory `Notes` column (column J) is not mapped, displayed, or searched.
- **No qualification thresholds.** A player with any valid figure appears in leaderboards.
- **No combined boundaries total.** Fours, sixes, and tens are shown separately.
- **Photos fall back to initials.** If a player has no photo, or the photo fails to load, an avatar with the player's initials is shown.

---

## Player cards and ratings

The **Player card** page creates a 720 × 1000 pixel card for a player and lets you download it as a PNG.

- **From the spreadsheet** mode builds the card from the selected season's figures.
- **Enter manually** mode lets you type figures for a player. These entries are **never saved** and **never written to the spreadsheet**. They disappear when you leave or reload the page.
- **Card types** (All-Rounder, Batter, Bowler) change only how the overall rating is weighted. They do not change any figures.

Each card shows four attributes (batting, power, tempo, and bowling) and an overall rating. Missing values use a neutral default, and no warnings are shown on the card.

Details:

- Card design: [`docs/14-player-card.md`](docs/14-player-card.md)
- Rating model: [`docs/15-rating-system.md`](docs/15-rating-system.md)

---

## Player photos

Player photos are linked from **column O of the Batting tab** of the sheet, one link per player. Changing a photo needs no code change.

- Links must start with `https://`.
- The photo must be publicly viewable.
- Current photos are hosted in a separate public repository (`zx-dr4gon7/mecricket.github.io`, folder `pictures`). **That repository must stay public**, or the photos stop showing and initials are shown instead.

---

## Installing as an app

The site includes a web app manifest, so it can be added to a phone's home screen with its own name and icon.

- **Manifest:** name "Blue Demon Cricket", standalone display mode, team colours, and icons (192 × 192, 512 × 512, and a maskable icon).
- **Offline use is not supported, by design.** The app needs an internet connection to show statistics.
- **Full Android install prompt:** this depends on a minimal service worker (installability only, no caching). That change is tracked in a separate pull request, so check the repository's open pull requests for its status.

---

## Technology

| Area | Tools |
|---|---|
| Interface | React 18, TypeScript 5.6 |
| Build | Vite 5 |
| Charts | Recharts 3 (loaded only where needed) |
| CSV parsing | Papa Parse 5.7 |
| Icons | Lucide React |
| Styling | Plain CSS with colour tokens (`src/styles/global.css`) |
| Unit and component tests | Vitest 2, Testing Library, jsdom |
| Browser tests | Playwright 1.63 (desktop and phone viewports) |
| Linting | ESLint 9 |
| Hosting | Vercel |

The site has no database, no server of its own, and no secrets in the browser code.

---

## Project structure

```
public/              Icons, logo, and web app manifest served as-is
src/
  app/               App shell, preferences, storage helpers
  components/        Shared UI: layout, statistics tables and charts, players, matches, card
  config/            Season list and team identity (edit seasons here)
  data/
    fixtures/        Sample data used by tests
    parsing/         CSV layouts and parsers for each tab
    refresh/         Loading, 5-minute refresh, last-good-data handling
  domain/cricket/    Cricket rules, player building, ratings, card model (pure logic, unit tested)
  pages/             One file per page
  styles/            Global styles and colour tokens
  test/              Shared test setup
e2e/                 Browser tests and their fixtures
docs/                Specification, decisions, and guides (see Documentation below)
```

---

## Running it on your computer

You need **Node.js 22 or newer** and **npm**.

1. Download the project:
   ```bash
   git clone https://github.com/zxdr4gon/mehscricket.git
   cd mehscricket
   ```
2. Install the packages:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   Open the address it prints (usually `http://localhost:5173`).

To check a production build locally:

```bash
npm run build
npm run preview
```

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm run build` | Type-checks the app and builds it for production |
| `npm run preview` | Serves the production build locally |
| `npm run typecheck` | Type-checks the app and the build configuration |
| `npm run lint` | Runs ESLint on the whole project |
| `npm test` | Runs unit and component tests (Vitest) |
| `npm run test:e2e` | Runs browser tests (Playwright). First run `npx playwright install chromium` |

---

## Testing

Run these before opening a pull request:

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

- **Unit tests** cover the cricket rules, parsing, rating maths, and card layout.
- **Component tests** cover the interface pieces.
- **Browser tests** load the pages at desktop and phone sizes, check season switching, refresh failures, the player card, comparisons, and table behaviour. They use sample data, so they never depend on the live sheet.

The browser tests build and serve the site automatically.

---

## Deployment

- Every change merged to **`main`** is deployed to production automatically.
- Every pull request branch gets its own **preview deployment**, shown on the pull request.
- Vercel deployment protection is **off**, so the site is public.
- To check a deployment, or roll back a broken one, see the Vercel steps in [`docs/13-claude-implementation-guide.md`](docs/13-claude-implementation-guide.md).

Vercel project settings: project `mehscricket`, team `zx-1e68`.

---

## Maintenance

Routine tasks are written for the owner, not a programmer:

- Updating figures and match results in the Google Sheet
- Checking both seasons after an update
- Troubleshooting stale or failed data
- Managing player photos
- Checking and rolling back Vercel deployments
- Adding a season (needs a developer)

See [`docs/13-claude-implementation-guide.md`](docs/13-claude-implementation-guide.md).

---

## Working on the project

- Work on a branch and open a pull request. Do not commit directly to `main`.
- Keep pull requests focused: one meaningful change per pull request.
- Merge only after the owner has approved it.
- Run the [testing](#testing) commands before opening the pull request.
- Keep the documentation accurate. If a change alters behaviour described in `docs/`, update that document in the same pull request.

Project status and history:

- `PROJECT_STATUS.md`: current state, completed work, deferred items
- `CHANGELOG.md`: what changed and when
- `DECISIONS.md`: approved decisions, with dates

---

## Documentation

| File | Contents |
|---|---|
| [`docs/00-master-specification.md`](docs/00-master-specification.md) | Authoritative product and technical specification |
| [`docs/01-product-vision-and-scope.md`](docs/01-product-vision-and-scope.md) | Purpose, audience, and scope |
| [`docs/02-information-architecture.md`](docs/02-information-architecture.md) | Pages and navigation |
| [`docs/03-visual-design-system.md`](docs/03-visual-design-system.md) | Colours, type, and visual rules |
| [`docs/04-pages-and-user-experience.md`](docs/04-pages-and-user-experience.md) | What each page shows and how it behaves |
| [`docs/05-player-profiles.md`](docs/05-player-profiles.md) | Player directory and profiles |
| [`docs/06-statistics-and-cricket-logic.md`](docs/06-statistics-and-cricket-logic.md) | Cricket rules and calculations |
| [`docs/07-data-architecture-and-google-sheets.md`](docs/07-data-architecture-and-google-sheets.md) | Sheet layouts, publishing, refresh |
| [`docs/08-features-and-interactions.md`](docs/08-features-and-interactions.md) | Interactions and features |
| [`docs/09-technical-architecture.md`](docs/09-technical-architecture.md) | Code structure and technical design |
| [`docs/10-responsive-design-and-accessibility.md`](docs/10-responsive-design-and-accessibility.md) | Phone layouts and accessibility |
| [`docs/11-quality-assurance-and-testing.md`](docs/11-quality-assurance-and-testing.md) | Test plan and launch checklist |
| [`docs/12-development-roadmap.md`](docs/12-development-roadmap.md) | Development phases and status |
| [`docs/13-claude-implementation-guide.md`](docs/13-claude-implementation-guide.md) | Owner maintenance guide (also contains implementation notes) |
| [`docs/14-player-card.md`](docs/14-player-card.md) | Player card design |
| [`docs/15-rating-system.md`](docs/15-rating-system.md) | Rating model |
| [`docs/16-planning-readme.md`](docs/16-planning-readme.md) | The original planning brief, kept for reference |

---

## Known limitations

- Statistics are shown only as the spreadsheet provides them. The site does not validate match results against outside sources.
- There are no individual match scorecards, because the sheets do not contain them.
- The `10s` column is not used in any total, and its meaning is still to be confirmed.
- Offline use is not supported, by design.
- The app icon is based on a 160 × 160 pixel logo, so it looks soft at full size. A 512 × 512 original logo would fix this.
- Browser testing covers Chromium only. Safari and Firefox have not been tested on real devices.
- Some spreadsheet discrepancies are unresolved (see `PROJECT_STATUS.md`). None are shown on the site.

The full list of deferred work is in `PROJECT_STATUS.md`.

---

## Security and privacy

- No secrets, passwords, or API keys are used or stored in the browser code or the repository.
- The published sheet and the site are both public. Do not put private information in the sheet.
- Visitors have no accounts. The site stores only two preferences on the device: theme and season.
- Dependency vulnerabilities are reviewed with `npm audit`. The remaining reported items are in development and test tools only.

To report a security problem, contact the repository owner directly. Do not open a public issue for it.

---

## Licence

No licence has been chosen yet. The owner should decide before the code is reused or shared beyond this project.
