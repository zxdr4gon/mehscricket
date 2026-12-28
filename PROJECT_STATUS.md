# Cricket Statistics Platform — Project Status

> **Purpose:** This is the current handoff document. Update it whenever a meaningful task or development phase is completed, and before ending a work session that may need to be resumed later.

## Current stage

**Stage:** Planning complete; implementation setup has not yet begun.

The product specification package has been prepared. The next step is to set up the project workspace and provide Claude with the specification and the team's source assets/data.

## Project summary

Build a polished, public, read-only cricket statistics website and installable PWA for one existing team.

- The website is for this specific team only, not a multi-team platform or SaaS.
- Anyone can browse. No accounts, login, or visitor editing.
- Google Sheets, published as CSVs, is the source of truth.
- The app should support the configured seasons and update data quietly.
- The design direction is restrained premium sports analytics: dark navy foundation, selective electric-blue accents, and a deliberately designed light theme.
- The app must work well on desktop and mobile.
- PWA installation is in scope; offline statistics support is explicitly out of scope.

## Approved technical direction

- React
- TypeScript
- Vite
- Custom CSS
- Recharts
- Papa Parse
- Lucide icons
- Vitest, React Testing Library, Playwright, TypeScript checks, and ESLint

Hosting/deployment direction: GitHub + Vercel. Start with the Vercel-provided domain; a custom domain can be considered later.

## Planning and specifications

The specification package contains:

- `README.md`
- `docs/00-master-specification.md`
- `docs/01-product-vision-and-scope.md`
- `docs/02-information-architecture.md`
- `docs/03-visual-design-system.md`
- `docs/04-pages-and-user-experience.md`
- `docs/05-player-profiles.md`
- `docs/06-statistics-and-cricket-logic.md`
- `docs/07-data-architecture-and-google-sheets.md`
- `docs/08-features-and-interactions.md`
- `docs/09-technical-architecture.md`
- `docs/10-responsive-design-and-accessibility.md`
- `docs/11-quality-assurance-and-testing.md`
- `docs/12-development-roadmap.md`
- `docs/13-claude-implementation-guide.md`

Read `docs/00-master-specification.md` first. Read the relevant supporting documents before implementing each area.

## Decisions that must not be silently changed

- One team only; no generic multi-team product.
- Public read-only access; no accounts.
- No offline statistics mode.
- No Records page, career aggregates, or cross-season aggregate statistics.
- No global/player/table/opponent search.
- Player details open in an overlay/modal from the Players directory.
- Missing player photos use initials avatars.
- Match Notes (column J) are not mapped, interpreted, displayed, searched, or used by the website.
- The spreadsheet's precomputed statistics are authoritative. Do not silently recalculate or replace them.
- Match result values are authoritative; do not infer a different result from scores.
- Overs use cricket notation: for example, `9.2` means 9 overs and 2 balls, not 9.2 decimal overs.
- Do not invent missing statistics.
- Follow the approved stack and visual direction unless the user explicitly approves a change.

See `DECISIONS.md` for the durable decision log.

## Inputs still required from the user

Do not invent these. Ask for them when they are needed, one clear request at a time.

- [ ] GitHub repository created and available to Claude
- [ ] Vercel account and GitHub connection completed
- [ ] Team's official name confirmed
- [ ] Original team logo and any approved brand assets supplied
- [ ] Published CSV URLs for all six season tabs supplied
- [ ] Any player photos or photo URLs verified as needed

The user expects clear, numbered, beginner-friendly instructions for every manual action. State the exact file, folder, page, button, or command; explain the expected success result. Prefer complete replacement files over asking the user to edit code snippets.

## Current progress

### Completed
- Product scope and core user experience planned.
- Visual direction and page structure approved.
- Spreadsheet structure and CSV data rules documented.
- PWA direction approved; offline mode rejected.
- Hosting and technical stack selected.
- Testing, performance, browser support, accessibility, privacy, and deployment expectations documented.
- Specification package prepared.

### In progress
- No implementation tasks have started yet.
- User setup of GitHub/Vercel and transfer of project materials is pending.

### Next actions
1. User creates the GitHub repository and connects it to Vercel.
2. User provides the specification package to Claude and adds these project-tracking files to the repository root.
3. User supplies the team's official logo/branding assets and published CSV URLs when requested.
4. Claude verifies the repository and data sources, then begins implementation in the phases defined in `docs/12-development-roadmap.md`.

## Development session handoff template

Update this section after each major task or phase:

- **Date:**
- **Phase/task:**
- **What changed:**
- **Files created or modified:**
- **Tests/checks run and results:**
- **Deployment status, if applicable:**
- **Known issues or blockers:**
- **Exact next step:**

Keep this file concise and factual. Never mark a task complete unless it has actually been implemented and verified.
