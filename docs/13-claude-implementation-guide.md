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
