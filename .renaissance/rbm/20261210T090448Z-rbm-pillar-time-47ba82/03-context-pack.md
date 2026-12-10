# Context pack

Bounded excerpts for the sanctum seat. Quotes are short. Inference is labeled. The seat should not treat unread UX notes as evidence.

## README, lines 1–7 and 19–28

"Pillar Time is an Executive Operating System derived from Pillar Brief." The same paragraph says the current build is the Personal Desktop Mode foundation: daily planning, reminders, review templates, meeting notes, important dates, Google Calendar context, Telegram delivery, and the existing source-grounded brief pipeline. Development instructions say `npm test`, `npm run check`, `npm run dev`, then open `http://127.0.0.1:42818/#/today`.

source: README.md
confidence: observed

## Architecture, lines 1–9 and 239–254

The architecture file says every feature should fit an executive record, connected systems, or policy-controlled automation. Its "first production-quality loop" is ten steps from receiving calendar, email, contacts, chat, task, meeting, and document data through normalize, brief, approve, execute, verify, and audit. It also says to defer commerce, travel purchasing, and autonomous external communication until that loop is reliable.

source: docs/executive-operating-system.md
confidence: observed

## Implementation boundary, lines 5–6 and 54–61

"The broader architecture is captured in Executive Operating System Architecture. Current implementation deliberately does not claim Executive Workspace Mode, multi-user collaboration, autonomous external actions, or completed connector-platform breadth."

Deferrals named in that file: desktop reminder notifications not delivered through the Tauri plugin; audio reminders not synthesized; meeting records are manual; brief-focused onboarding still exists; Executive Workspace Mode, role/delegation, policy engine, typed external action execution, and shared-service queues "are architecture commitments, not yet implemented in this local-first pass."

source: docs/pillar-time-implementation.md
confidence: observed

## User manual, lines 1–9 and 54–62

The manual says it is written so a 12 year old can understand it, and that Pillar Time helps you decide what matters today. The fast path is: open Today, type what is in your head, click Generate Day Plan, read Today's Three, look at proposed calendar blocks, approve only the actions that look right.

source: docs/USER_MANUAL.md
confidence: observed

## Manifests

`package.json` name `pillar-time`, version `0.2.8`, test script `node --test tests/*.test.js`, dev script runs `server/index.js`. `src-tauri/tauri.conf.json` productName `Pillar Time`, identifier `com.pillartime.desktop`, shortDescription "Local-first time-management agent." `src-tauri/src/lib.rs` sets backend port 42818.

source: package.json, src-tauri/tauri.conf.json, src-tauri/src/lib.rs
confidence: observed

## Screens that exist

`src/main.jsx` nav groups: Plan (Today, Planner, Reminders, Reviews); Context (Intelligence, Sources, Documents, Meetings, Linear, Trusted Context, Approvals); Configure (Brief Setup, Perspective Lenses); System (Settings). The screen map also includes Telegram, which is linked from Overview rather than the top nav array.

source: src/main.jsx lines 48–53 and 5519–5536
confidence: observed

## Local record that exists

`server/index.js` creates SQLite tables including sources, workflow runs, approval items, audit logs, telegram and model settings, connector credentials, and time tables: `time_preferences`, `time_tasks`, `daily_commitments`, reminders, review templates, important dates, meeting records, plus trusted-context tables. `daily_commitments` is a date, title, rank, and status. `time_tasks` has leverage, due date, waiting-on, and status defaulting to inbox. No `CREATE TABLE` for policies, workspaces, delegations, people, or trips was found in `server/`.

source: server/index.js lines 111–549 and 313–466; search for those table names
confidence: observed

## Approval path that exists

`POST /api/approvals/:id/execute` runs only after status is approved. The handled actions in that handler are calendar block creation and Linear create, update, and comment. Other actions throw "Unsupported approval action".

source: server/index.js lines 7739–7768
confidence: observed

## Reminder path that exists

When a desktop text reminder is due, the server records a delivery attempt with status `skipped` and error "Desktop notification adapter pending Tauri notification permission wiring."

source: server/index.js lines 4235–4236
confidence: observed

## Name rupture

`SECURITY.md` line 3 calls the product Pillar Brief. `docs/setup-guide.md` line 1 is "Pillar Brief Setup Guide". `.gitignore` still names `pillar-brief-backend` sidecar binaries beside `pillar-time-backend`.

source: SECURITY.md, docs/setup-guide.md, .gitignore
confidence: observed

## Ranking helper

`server/timeEngine.js` ranks candidates with fixed leverage weights (unblock highest, admin lowest) and exports `defaultPrimaryCalendarIds` as two literal addresses. Those addresses are not repeated in this pack.

source: server/timeEngine.js lines 1–12 and 44–66
confidence: observed

## Tests present, not run

`tests/timeEngine.test.js` imports ranking and calendar helpers and asserts them in-process. `tests/linearClient.test.js` includes an opt-in live smoke gated by `RUN_LINEAR_SMOKE`. `tests/runtimeSeparation.test.js` contains many assertions whose titles refer to source text, navigation, and copy. None of these files were executed.

source: package.json, tests/timeEngine.test.js, tests/linearClient.test.js
confidence: observed for presence; NOT_TESTED for results

## Inventory card

Coverage `complete_with_declared_exclusions`. 294 regular files included, 7 omissions, 0 errors. Fingerprint is not a git SHA. Language counts are only those printed by the helper in `02-inventory.md`. `vendor/`, `.git`, `public/assets/generated`, lockfiles, `.env.example`, and `.npmrc` are omitted as units or name matches.

source: 02-inventory.md
confidence: observed

## Inferences allowed to the seat

- The nearer product the code is built to run is the one-person Today desk, not the workspace operating system. This is an inference from the implementation deferrals plus the tables and screens above.
- "Commitment" in the user manual is the important daily object; `daily_commitments` is narrower than the architecture's cross-system Commitment state model. The table shape supports the narrowness; the author's intended vocabulary match is an inference.
