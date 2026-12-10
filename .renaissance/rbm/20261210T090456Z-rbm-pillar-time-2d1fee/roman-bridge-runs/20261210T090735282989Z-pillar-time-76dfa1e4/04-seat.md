# Seat

Mode: sanctum. One reader. Not four agents. Packet: `02-inventory.md`, `03-ecosystem.md`, `03-context-pack.md`, plus the cited verification reads those packets already name.

## Q1 Purpose

What is the core purpose this piece of software is built to achieve?

The tree and the user manual describe a private desktop command center for one person. It keeps a local SQLite record, opens on Today, ranks the day into Highest Leverage Today and Today's Three, and keeps planning, reminders, reviews, meetings, sources, and an intelligence brief beside that day. Google Calendar, Telegram, Linear, model providers, and a few other connectors are optional doors out of that record. The README also calls the product an Executive Operating System with policy-controlled automation. The architecture document specifies workspace mode, delegation, and a full connector platform. The implementation document and the onboarding screen say those are commitments, not this build. The purpose a stranger can test is the one-person day, not the unbuilt shared system.

Purpose test: This build is doing its job when one person, on their own computer, can set down the day, see Today's Three, and let only an approved calendar block or Linear change leave the machine.

## Q2 Finished state

What would this repository's software stack work like in its finished state?

A person opens the Pillar Time desktop app. A Rust shell starts a Node sidecar on `127.0.0.1:42818` and shows the React UI. The app reads and writes `pillar-time.sqlite` on that machine. Today shows the day's ranked work, reminders, and calendar context. Planner, reminders, reviews, meetings, documents, sources, trusted context, and approvals are pages in the same local app. If the person connects Google Calendar or Linear, approved actions can create calendar blocks or change Linear issues. Telegram can deliver text the person has turned on. Updates can be checked from the packaged app against the GitHub updater manifest. The finished state of *this* system is that loop being reliable for one local user, including the reminder and document gaps the implementation note already names. It is not a second product that replaces the local app with a multi-user service.

## Q3 Gap

What is the gap between where we are now and that finished state?

Missing product, supported by the implementation note, the onboarding sentence, and the approval handler:

- No Executive Workspace Mode, shared database, assistant views, or delegation model in the code that was read.
- No policy engine of the kind the architecture document specifies. Approval execution is a short allowlist: calendar blocks and three Linear mutations. Other actions throw `Unsupported approval action`.
- Architecture first-release connectors that were not found as implementations in the searched server routes: Gmail, Google Contacts, Google Drive and Docs, Slack. Google Calendar, Telegram, and Linear routes do exist.
- Desktop reminder text is recorded as skipped until a Tauri notification adapter is wired (`server/index.js`).
- The trusted-context plan still defers an encrypted vault, full webhook normalization, model injection on every LLM call, and conflict merge UI. A search of `server/*.js` for "vault" returned no matches.
- `package.json` points `promo:studio` and `promo:render` at a `promo/` directory that is not in the tree.

Missing polish and paper drift, not a missing app:

- `SECURITY.md` and `docs/setup-guide.md` still speak as Pillar Brief.
- The setup guide recommends OpenAI model `gpt-5.4-mini`. The UI default in `src/main.jsx` is `gpt-4.1`.
- Three short descriptions coexist: Executive Operating System (README), time-management agent (`tauri.conf.json`), and daily command center (user manual).
- The implementation note says audio reminders are not synthesized and that brief-era onboarding should be redesigned. Those sentences are paper claims. This run did not execute the app to re-check them.
- `defaultPrimaryCalendarIds` in `server/timeEngine.js` hardcodes two personal calendar email addresses. That fits a single known desk more than a product a stranger installs and starts blank.

Tests exist and were not run. A file that asserts source text is not a running day. Grade for test success and for UI behavior: NOT_TESTED.

## Q4 Child sequence

What would a child with no context need to see and or hear first, then second, then third, in order to understand what this is for?

### First

- See: The Today page, with a box to type what is in your head and a button that says Generate Day Plan.
- Hear: This is a place to put the day down so your head does not have to hold all of it.

### Second

- See: Today's Three, the planner, reminders, and a calendar proposal that waits until someone presses approve.
- Hear: It helps pick what matters today, and it does not change your calendar or your task list until you say yes.

### Third

- See: The sentence on the profile step that says this copy is for one person on their own computer, and the settings page where calendar, Telegram, and Linear are optional.
- Hear: It lives on your computer. The bigger shared office in the long plan is not this app yet.

## Evidence

- `README.md` — personal desktop foundation and local SQLite.
- `docs/USER_MANUAL.md` — decide what matters today.
- `docs/executive-operating-system.md` — three layers and workspace mode.
- `docs/pillar-time-implementation.md` — deferrals named by the authors.
- `src/main.jsx` — nav, default route, onboarding limit, model default `gpt-4.1`.
- `server/index.js` — SQLite path, port, reminder skip, approval allowlist.
- `server/timeEngine.js` — leverage ranking and hardcoded calendar ids.
- `server/trustedContext.js` — trust levels and partition filters.
- `server/linearClient.js` — Linear GraphQL client.
- `src/feedbackClient.js` — optional feedback POST.
- `src-tauri/tauri.conf.json`, `src-tauri/src/lib.rs` — desktop shell and local sidecar.
- `SECURITY.md`, `docs/setup-guide.md` — predecessor wording.
- `02-inventory.md` — language counts from the helper, not rewritten.

## Inferences

- Inference: the practical finished state of this repository is a reliable one-person desk, because the authors already separated that from workspace mode. Confirmation would be a human attesting the AIM sentence.
- Inference: many `tests/runtimeSeparation.test.js` cases check source text rather than a running window. That is inferred from test names and the `assert.match` style seen in the v0.2.8 diff and the test file. Running them would still be NOT_TESTED until someone runs the command.
- Inference: absence of Gmail, Slack, Drive, and a policy-table implementation is based on route and word searches, not a proof that no string exists anywhere in unread lines.

## What I did not read

Vendor binaries, git objects, lockfiles, `.env.example`, `.npmrc`, generated public assets, full bodies of `server/index.js` and `src/main.jsx`, the `docs/ux-readiness/` pass series, GitHub issue bodies, and every release note before v0.2.8.
