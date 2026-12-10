# Canon — Transformation-Agency/pillar-time @ 61e576afec97d07a1601ae10166a6d5bc16f602f

## Purpose

Pillar Time at tag `v0.2.8` is a local desktop command center for one person. It keeps planning, reminders, reviews, meetings, sources, and an intelligence brief in a SQLite file on that machine, opens on Today, and sends calendar blocks or Linear changes out only through an approval action. The README and the architecture document also describe an Executive Operating System with assistants, shared records, and policy-controlled automation. The implementation note and the onboarding screen say that larger system is not enabled.

Purpose test: This build is doing its job when one person, on their own computer, can set down the day, see Today's Three, and let only an approved calendar block or Linear change leave the machine.

## Finished state

The person opens the packaged app or the local server. The Tauri shell starts the Node backend on `127.0.0.1:42818`. The React UI shows Today first. The day can be captured, ranked, and turned into calendar proposals. Reminders, reviews, meetings, documents, trusted context, and approvals stay in the same local database. Optional connectors cover Google Calendar, Telegram, Linear, model providers, and the other routes already in `server/index.js`. A signed update check looks at the GitHub latest-release manifest. Completion of this same system means that one-person loop holds, including reminders that actually notify the desktop and papers that describe this product rather than Pillar Brief. It does not mean inventing the shared workspace inside this pass.

## Gap

Missing product, cited in code and in `docs/pillar-time-implementation.md`: workspace mode, delegation, the architecture's policy engine, the unbuilt Gmail/Slack/Drive-class connectors, desktop reminder delivery (the scheduler writes a skipped attempt), and the trusted-context deferrals (encrypted vault, full webhook normalization, context on every model call, merge UI). The approval executor allowlist is calendar blocks plus Linear create, update, and comment.

Missing polish: `SECURITY.md` and `docs/setup-guide.md` still say Pillar Brief. The setup guide's recommended OpenAI model (`gpt-5.4-mini`) does not match `defaultOpenAiModel` (`gpt-4.1`) in `src/main.jsx`. `promo/` is named by scripts and absent from the tree. Two calendar email addresses are hardcoded in `defaultPrimaryCalendarIds`.

Test files exist. This run did not execute them. UI behavior is NOT_TESTED. Inference: a large part of `tests/runtimeSeparation.test.js` matches source text, so a green run would still not be a watched session of Today.

## Child sequence

### First

- See: Today, a place to type what is in your head, and Generate Day Plan.
- Hear: This is where the day goes so your head does not have to hold all of it.

### Second

- See: Today's Three, reminders, and a calendar change that waits for approve.
- Hear: It helps choose what matters today, and it waits for a yes before it changes the calendar or the task list.

### Third

- See: The profile step that says this copy is for one person, and Settings where outside services are optional.
- Hear: It lives on your computer. The shared office in the long plan is not this app yet.

## Evidence

- `README.md` — personal desktop foundation, local SQLite.
- `docs/USER_MANUAL.md` — "decide what matters today."
- `docs/executive-operating-system.md` — operating-system layers and workspace mode.
- `docs/pillar-time-implementation.md` — deferrals the authors already wrote down.
- `src/main.jsx` — nav, Today route, onboarding limit.
- `server/index.js` — database, port, reminder skip, approval allowlist.
- `server/timeEngine.js` — ranking weights and default calendar ids.
- `src-tauri/tauri.conf.json` — product name, version `0.2.8`, identifier `com.pillartime.desktop`.
- `02-inventory.md` — helper language table, unchanged.

## Inferences

- The aim sentence treats the implemented one-person desk as the purpose to test, and treats the architecture document as a further intention. A human attestation would confirm or replace that choice.
- Connector absence is from searches of routes and names, not from a line-by-line reading of all 8551 lines of `server/index.js`.

## What we did not read

Vendor tree, lockfiles, credential-like filenames, full server and UI sources, UX pass notes, issue bodies, and any live test or window.

## Next ring

- Full mode was not requested. Four separate seats were NOT_RUN. One assistant wrote this page.
- Language experts were not commissioned. NOT_RUN.
- Publication is only the draft research pull request ordered by the stage contract. It is not a merge and not a product change.
