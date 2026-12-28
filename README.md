# Cricket Statistics Platform — Planning Package

This repository contains the approved product and implementation specification for a public cricket statistics platform for one existing team.

## Start here

1. Read `docs/00-master-specification.md`. It is the authoritative source of truth.
2. Read `docs/13-claude-implementation-guide.md` before implementation.
3. Read the other documents as needed. They divide the requirements into manageable topics.

## Important project constraints

- This is a single-team website, not a multi-team SaaS product.
- It is a new standalone project. Do not reuse or alter the existing Blue Demon Cricket website.
- The Google Sheet is the source of truth. Published CSVs feed the website.
- The site is public and read-only. There are no visitor accounts.
- The launch experience is a responsive website and installable PWA, not a native App Store application.
- Offline statistics support is explicitly out of scope.
- The website must use the existing team name, logo, and colors. Do not invent a new identity.
- If a player photo is missing or fails to load, show an avatar containing that player's initials.
- The MatchHistory `Notes` column is not to be mapped, displayed, searched, or used by the website.

## Before implementation

The owner will provide:
- The existing team logo (preferably PNG or SVG) or it will be in `imgs/logo.png`
- Any known official team color codes, if available.
- Any optional team assets or player photos they want included.
- The GitHub repository and Vercel project setup, following Claude's instructions.
- The published CSV URLs for the six spreadsheet tabs.

Do not invent missing team details, logo files, player photos, CSV URLs, or credentials. Ask for the missing item and give clear instructions.

## Decision status

The decisions recorded in the specification are approved unless explicitly marked as an implementation-time detail or an item requiring owner-provided information. If documents appear to conflict, follow `00-master-specification.md` and report the conflict rather than silently choosing.
