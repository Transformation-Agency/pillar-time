# Canon — Transformation-Agency/pillar-time @ 61e576afec97d07a1601ae10166a6d5bc16f602f

## Purpose

Pillar Time, as the current build describes itself, is a local desktop desk for one person: a private SQLite record of the day, a short plan, and an approval step before a supported calendar or Linear change is sent. The same repository also contains an architecture for an Executive Operating System with assistants, a policy engine, and many more connectors. The implementation note says that larger system is not what this pass claims. A stranger's purpose test is in `12-aim.md`.

Grade: personal desk SUPPORTED. Full operating system as current behavior CONTRADICTED.

## Finished state

A person opens the Pillar Time app on their own computer. It starts a local backend and shows Today. They enter what is in their head, generate a day plan, read a short list, and approve or reject proposed calendar blocks and Linear changes. Reminders, reviews, meetings, sources, and trusted context live in the same local database. Optional model, Telegram, and source connections stay off until configured.

That is the finish line of the desk already under construction. The architecture file's finish line is a shared workspace with a durable queue, permissions, and a wider connector set. Inference: that second finish line is a later mode, not a description of v0.2.8.

## Gap

Missing product, relative to the architecture file: workspace identity, delegation, a versioned policy store, a relationship directory, and the mail, chat, and file connectors named in the first-release stack. No matching tables were found in the server migration that was read.

Unfinished desk, relative to the implementation note and the code: desktop reminders are stored and then marked skipped; audio reminders are not delivered; meeting prep is manual; first-run still follows the brief setup; `SECURITY.md` and `docs/setup-guide.md` still say Pillar Brief. The approval executor is real and narrow (calendar blocks and Linear mutations), which contradicts both "there is no executor" and "the general policy executor is done."

`daily_commitments` is a title for a date. The architecture's Commitment object is larger. Inference: the words match more closely than the tables do.

Runtime behavior of the UI and the test script is NOT_TESTED.

## Child sequence

### First

- See: Today, a typing box, and a button that makes a short plan.
- Hear: This is a private desk for one person's day.

### Second

- See: A short list, a calendar suggestion waiting for a yes, and a reminder switch that starts off.
- Hear: It can suggest changes, and it should wait for you before it sends them. The desktop reminder ping is not finished.

### Third

- See: A large plan for a shared office next to a note that the office is not built, plus setup pages that still say Pillar Brief.
- Hear: The bigger machine is a plan. Some instructions still use the old name.

## Evidence

- README.md — Personal Desktop Mode foundation derived from Pillar Brief.
- docs/USER_MANUAL.md — Today, day plan, Today's Three, approval.
- docs/executive-operating-system.md — operating-system layers and the ten-step loop.
- docs/pillar-time-implementation.md — non-claims and deferrals.
- src/main.jsx — Plan, Context, Configure, and System screens.
- server/index.js — local tables, skipped reminder attempt, narrow execute handler.
- SECURITY.md, docs/setup-guide.md — Pillar Brief names remain.
- 02-inventory.md — deterministic coverage; language table left as the helper wrote it.

## Inferences

- The nearer aim is the personal desk. A human attestation of `12-aim.md` would confirm or replace it.
- The architecture's workspace is a later mode of this product, not a hidden implementation missed in the tables that were read. Unread UX notes could add design detail; they were not claimed as code.
- v0.2.8 ships as a desktop release. Installing the DMG was not done, so "a downloaded build launches" is NOT_TESTED.

## What we did not read

UX-readiness bodies, older release notes, full server and UI sources, `vendor/`, and the 11 open issues. No tests. No browser. No second agent.

## Next ring

- Full mode was not requested. Separate agents were not available as an isolated council. Full mode is NOT_RUN.
- Language experts were not commissioned. NOT_RUN.
- Publication is limited to the draft pull request of this ledger on the named feature branch. No merge and no write to `main`.
