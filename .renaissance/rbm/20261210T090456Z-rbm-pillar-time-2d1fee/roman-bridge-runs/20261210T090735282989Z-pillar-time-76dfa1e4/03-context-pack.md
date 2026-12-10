# Context pack

Bounded excerpts for the sanctum seat. Quotes are short. Line ranges are from the pinned checkout.

## README

"The current build implements the Personal Desktop Mode foundation: daily planning, reminders, review templates, meeting notes, important dates, Google Calendar context, Telegram delivery, and the existing source-grounded intelligence brief pipeline."

"The app is designed to run on your machine with a local SQLite database."

source: `README.md` lines 3–5

## User manual

"Pillar Time helps you decide what matters today, put it on your calendar, and stop carrying the whole plan in your head."

"The fastest way to use the app is: Open Today. Type or paste anything important that is in your head. Click Generate Day Plan."

source: `docs/USER_MANUAL.md` lines 9 and 55–58

## Architecture versus implementation

Architecture: "Every feature should fit into at least one of these layers: Executive record; Connected systems; Policy-controlled automation."

Implementation: "Executive Workspace Mode, role/delegation support, policy engine, typed external action execution, and shared-service audit/event queues are architecture commitments, not yet implemented in this local-first pass."

Onboarding UI: "This build is for one local user. Executive Workspace Mode, assistants, shared approvals, and policy-controlled external action execution are architecture commitments, not enabled in this DMG."

source: `docs/executive-operating-system.md` lines 5–9; `docs/pillar-time-implementation.md` lines 59–61; `src/main.jsx` lines 4129–4130

## What the screen contains

Navigation groups in `src/main.jsx`:

- Plan: Today, Planner, Reminders, Reviews
- Context: Intelligence, Sources, Documents, Meetings, Linear, Trusted Context, Approvals
- Configure: Brief Setup, Perspective Lenses
- System: Settings

Default route is the hash, or `today` when the hash is empty (`src/main.jsx` around the `location.hash` read).

## Local record

`server/index.js` opens SQLite with `DatabaseSync` from `node:sqlite`. Default database path is `pillar-time.sqlite` under `PILLAR_TIME_DATA_DIR` or `data/`. Default port is `process.env.PORT || 42818`.

Time tables created there include `time_preferences`, `time_tasks`, `daily_commitments`, `reminders`, `review_templates`, `important_dates`, and `meeting_records`. Trusted-context tables include `context_constitution_versions`, `profile_facts`, and `context_envelopes`.

## Approval gate that exists

`POST /api/approvals/:id/execute` runs only `calendar.create_blocks`, `calendar.create_block`, `linear.create_issue`, `linear.update_issue`, and `linear.add_comment`. Any other action raises `Unsupported approval action`.

source: `server/index.js` lines 7739–7768

## Reminder gap in code

When a reminder asks for desktop text, the scheduler records a skipped attempt with the error "Desktop notification adapter pending Tauri notification permission wiring."

source: `server/index.js` lines 4235–4236

## Predecessor-doc drift

`SECURITY.md` line 3: "Pillar Brief is a local-first personal briefing app."

`docs/setup-guide.md` title: "Pillar Brief Setup Guide." It recommends OpenAI model `gpt-5.4-mini`. `src/main.jsx` sets `defaultOpenAiModel` to `gpt-4.1`.

## Ranking defaults

`server/timeEngine.js` exports `defaultPrimaryCalendarIds` as two literal email calendar ids. Tests in `tests/timeEngine.test.js` use one of those ids.

## v0.2.8 change

`docs/release-notes/v0.2.8.md`: Help → Send Feedback, optional screenshot, routed to the shared feedback server with `product: pillar-time`. `src/feedbackClient.js` defaults the base URL to `https://project-cw1bz.vercel.app` unless an env override is set.

## Shell

`src-tauri/tauri.conf.json` short description: "Local-first time-management agent." Long description names daily planning, reminders, reviews, meetings, calendar context, and local intelligence workflows. Updater endpoint points at the GitHub latest-release `latest.json`. `src-tauri/src/lib.rs` binds the sidecar to `http://127.0.0.1:42818`.

## Tests present, not run

`package.json` script `test` is `node --test tests/*.test.js`. Four test files exist: `tests/timeEngine.test.js`, `tests/trustedContext.test.js`, `tests/linearClient.test.js`, `tests/runtimeSeparation.test.js`. This run did not execute them. Grade: NOT_TESTED.

## Missing named script target

`package.json` has `promo:studio` and `promo:render` under `promo/`. No `promo/` directory is in the tree.
