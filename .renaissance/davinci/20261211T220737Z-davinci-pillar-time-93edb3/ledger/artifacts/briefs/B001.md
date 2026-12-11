# Pillar Time design briefing — B001

Status: conditional proposal, awaiting human attestation. This page is a workshop brief, not permission to build, run the proposed experiment, merge, or deploy.

| Field | Value |
| --- | --- |
| Target | Transformation-Agency/pillar-time |
| Product pin | `61e576afec97d07a1601ae10166a6d5bc16f602f` (tag `v0.2.8`, subject `Release v0.2.8`) |
| Working tree at inventory | clean; fingerprint `fc3341ff536dc9cf0c771b8f93f716164a8fb2daa1cf1f5f903feac3c5e7b764` |
| Mode | workshop. Creative questionnaire D4a is NOT_RUN |
| Skill | davinci 3.0.0-pilot.1 (`jedisherpa/renaissance-skills@a95caa2`) |
| Dispatch run | `20261211T220737Z-davinci-pillar-time-93edb3` |
| Writer | one Cursor cloud agent, `bc-134e3724-e7e4-4ffa-863d-2f2b6ee114e7`, sequential reading only |
| Authority now | research and design documents. No implementation authority |

## The decision this brief is waiting on

Paul chooses three things before Brunelleschi plans: which unattested aim sentence stands, whether the next slice finishes the one-person desk or commissions Executive Workspace Mode, and which of the two valid Roman Bridge packets later stages must bind. Until those choices are attested, this brief is a recommendation with the objection kept beside it.

Recommended direction, still unratified: finish the personal desk. Keep the approval gate narrow. Leave the shared office on the shelf.

## Inherited purpose

Two Roman Bridge 1.1.0 packets validate against this same commit. Both say a human has not attested the aim. Their inventory file is byte-identical to the inventory this workshop just produced (`02-inventory.json` SHA-256 `d387f82ea0434d2a2cd4660bde6fae604dc765367ef9e8817bbb47922e15c101`). This workshop does not merge their pages and does not pick a newest packet.

Purpose-test sentence from run `20261210T090448Z-rbm-pillar-time-47ba82` (draft PR 171):

> A stranger can test this repository's purpose by using the local app at Today: put in one real obligation, generate a day plan, and see a short list plus calendar proposals that do not leave the machine until a person approves them.

Purpose-test sentence from run `20261210T090735282989Z-pillar-time-76dfa1e4` (draft PR 170):

> This build is doing its job when one person, on their own computer, can set down the day, see Today's Three, and let only an approved calendar block or Linear change leave the machine.

The user manual states the job in its own words (`docs/USER_MANUAL.md`):

> Pillar Time helps you decide what matters today, put it on your calendar, and stop carrying the whole plan in your head.

Proposed clarification, not adopted: use the second sentence as the purpose test for planning. Practical consequence: the necessary track is the one-person Today loop, including a reminder that actually reaches the desktop and papers that name Pillar Time. Executive Workspace Mode stays optional exploration until a separate scope decision commissions it. Adoption of this clarification needs Paul's explicit words. An agent does not ratify it.

## What the records and the code say about purpose

OBSERVED. `README.md` opens by calling Pillar Time an Executive Operating System with a canonical executive record, connected systems, and policy-controlled automation, then says the current build implements Personal Desktop Mode.

OBSERVED. `docs/pillar-time-implementation.md` says the current implementation does not claim Executive Workspace Mode, multi-user collaboration, autonomous external actions, or completed connector-platform breadth. The Current Deferrals section lists desktop reminder delivery, audio reminders, manual-only meeting records, brief-focused onboarding, and the workspace services as not yet implemented.

OBSERVED. The onboarding profile step in `src/main.jsx` says: "This build is for one local user. Executive Workspace Mode, assistants, shared approvals, and policy-controlled external action execution are architecture commitments, not enabled in this DMG."

OBSERVED. `POST /api/approvals/:id/execute` in `server/index.js` runs only `calendar.create_blocks`, `calendar.proposed_schedule`, `calendar.create_block`, `linear.create_issue`, `linear.update_issue`, and `linear.add_comment`. Any other action throws `Unsupported approval action`. The row must already be `approved`. The Today approvals screen asks for a separate Execute confirmation before that route is called.

Grade: personal desk in source and docs, SUPPORTED. Full operating system as current behavior, CONTRADICTED by the implementation note, the profile screen, and the allowlist. Runtime of Today, NOT_TESTED. This workshop did not install dependencies, start the server, or run `npm test`.

## What is standing

A person is meant to open a desktop shell named Pillar Time (`src-tauri/tauri.conf.json` productName and version `0.2.8`, identifier `com.pillartime.desktop`). The shell binds the backend to `127.0.0.1:42818` (`src-tauri/src/lib.rs`). The React app's Plan group opens on Today (`src/main.jsx`). Today has a capture field, Generate Day Plan, Highest Leverage Today, and Today's Three.

Behind that page, `server/index.js` keeps a local SQLite record. The implementation note names tables for preferences, tasks, daily commitments, reminders, reviews, important dates, and meetings. Ranking lives in `server/timeEngine.js` with explicit leverage weights. Suggestions are labeled in the UI as offerings, not orders.

Reminders default quiet. The scheduler sends a Telegram text when that channel is configured. When desktop text is due, the same tick writes a delivery attempt with status `skipped` and error `Desktop notification adapter pending Tauri notification permission wiring.` Audio channel flags are stored. That tick does not synthesize audio.

Calendar classification treats two hardcoded mailboxes as primary calendars (`defaultPrimaryCalendarIds` in `server/timeEngine.js`: `pjacooper@gmail.com` and `paul@transformationagency.com`). A fresh launch therefore assumes those calendars unless the caller passes different ids.

`SECURITY.md` begins "Pillar Brief is a local-first personal briefing app." `docs/setup-guide.md` is titled "Pillar Brief Setup Guide" and recommends OpenAI model `gpt-5.4-mini`. `defaultOpenAiModel` in both `src/main.jsx` and `server/index.js` is `gpt-4.1`. `THIRD_PARTY_NOTICES.md` still opens on the Pillar Brief name. The onboarding lockup function is still named `PillarBriefLockup`; its accessible name defaults to Pillar Time.

## What done looks like

Human outcome, if the proposed clarification is adopted: one person can empty the day into Today, see a short protected list, and let a calendar block or a Linear change leave the machine only after they approve it and then confirm execution.

Three interactions already present in the source, described here as the journey to protect:

1. Capture. Open Today, type what is in your head, choose Generate Day Plan.
2. Choose. Read Highest Leverage Today and accept or edit Today's Three. The copy already says these are offerings, not orders.
3. Release. Approve a calendar or Linear proposal, then Execute. Unsupported actions stay refused. Nothing in this slice adds a silent sender.

A child can say the finish line back: the desk for the day is real, the desktop ping and the old-name pages are unfinished, and the shared office is still a drawing.

## Necessary proposals

Each item is PROPOSED. None of it is built by this workshop.

### N1 — Desktop reminder reaches the person

- Human outcome: a reminder that is switched on can ping the desktop.
- Current evidence: `runTimeReminderSchedulerTick` records `skipped` for `desktopText` with the pending-adapter error. Master and per-reminder switches exist and start off. Telegram text can already send when paired.
- Desired behavior: when the master switch, the reminder, and desktop text are on, a due occurrence notifies the desktop and the attempt row records that delivery. Paused, skipped, and disabled reminders stay silent.
- Protected nuance: quiet-by-default stays. Telegram delivery stays a separate channel. Do not turn reminders on to prove the feature.
- Acceptance check: a due desktop reminder no longer stores that pending-adapter skip. A reminder with the master switch off stores no send.
- Dependencies: Tauri notification permission, as the error string already names.
- Owner: Paul for scope; a later implementer only after a plan is authorized.
- Risk: a permission prompt on first ping. Smallest slice is one text notification path, not audio.

### N2 — Operator papers name this product

- Human outcome: a person following the security note or the setup guide is setting up Pillar Time, and the recommended OpenAI model matches the model the screen will save.
- Current evidence: `SECURITY.md`, `docs/setup-guide.md`, and `THIRD_PARTY_NOTICES.md` still say Pillar Brief. The setup guide's `gpt-5.4-mini` does not match `defaultOpenAiModel` `gpt-4.1`.
- Desired behavior: those three opening pages say Pillar Time. The guide's OpenAI default matches `gpt-4.1` unless Paul changes both the guide and the two constants together.
- Protected nuance: release notes that are telling the history of the split from Pillar Brief keep that history. Port `42818` stays, because `docs/RELEASING.md` says it is deliberately different from Pillar Brief's port.
- Acceptance check: a search of those three current pages no longer introduces the app as Pillar Brief, and one model string is shared by the guide and both constants.
- Risk: low. This is copy, and it changes what an operator trusts.

### N3 — First run teaches the desk

- Human outcome: the first sitting shows Today, a quiet reminder default, and the fact that outside actions wait.
- Current evidence: welcome heading is "Set up your executive operating system." The profile step already tells the truth about workspace mode. Later steps still walk a brief, sources, and connectors. `docs/pillar-time-implementation.md` already asks for a Pillar Time first-run flow.
- Desired behavior: the welcome and the earliest steps teach Today, Today's Three, and the approval wait. Connector and brief setup stay available after that, clearly optional.
- Protected nuance: keep the profile sentence that workspace mode is not enabled. Do not remove the Intelligence pipeline; it is standing product under its own nav.
- Acceptance check: a first-run reading names Today before it names brief setup, and the workspace notice is still on the profile step.
- Risk: people who rely on the old brief-first checklist need the later steps to remain reachable.

### N4 — Primary calendars belong to the person who is present

- Human outcome: a new install does not treat two named mailboxes as the person's own calendars.
- Current evidence: `defaultPrimaryCalendarIds` is `["pjacooper@gmail.com", "paul@transformationagency.com"]`. `classifyCalendarEvents` uses that list when no other ids are passed, and a primary calendar becomes a hard block on the day.
- Desired behavior: with no saved preference, primary ids are empty or `primary` only. After the person chooses calendars, classification works as it does now.
- Protected nuance: hard block versus soft context is load-bearing. This slice changes the default identity, not the classifier.
- Acceptance check: a run with no saved calendar preference does not mark those two addresses as primary.
- Risk: an existing desktop database that has been depending on the default will need the person's chosen calendars saved before classification matches today. That migration choice is part of the later plan, and it is still open.

### N5 — Keep the narrow gate (constraint, not a new feature)

- Human outcome: a calendar block or a Linear create, update, or comment leaves the machine only after approve and a separate execute confirm. Anything else is refused.
- Current evidence: the allowlist and the `approved` precondition in `server/index.js`; the Execute confirmation string in `src/main.jsx`.
- Desired behavior: N1–N4 do not widen this list and do not collapse approve and execute into one silent action.
- Acceptance check: an item that is not `approved` is refused; an unknown action still returns `Unsupported approval action`.
- Protected nuance: the UI copy that suggestions are offerings, not orders, stays on Today.

## Recommendation and the objection

Preferred direction: adopt the one-person purpose test, then plan N1–N4 under constraint N5. Evidence: the implementation note, the profile screen, the Today page, and the executor agree with that sentence. The architecture paper describes a further intention.

Strongest objection: `README.md` leads with the Executive Operating System. If that sentence is the purpose Paul wants built, finishing reminders and renaming pages is the wrong slice, and the alternative is to commission workspace mode as new work with its own aim attestation. That alternative becomes preferable when Paul says the architecture paper is the current purpose, or when a watched session shows Today cannot carry the one-person loop the manual describes.

No priority ranking was supplied in this dispatch. The recommendation follows the purpose both research packets already drafted. It is not a vote and it is not a decision.

## Proposed experiment

Name: desk-stands check. Status: NOT_TESTED. This workshop did not run it. Permission to run it was not granted.

What to do, only after a person authorizes it on this commit: run `npm test`, start the app the way the README describes, and open `http://127.0.0.1:42818/#/today`. Put in one obligation. Generate a day plan. Look for Today's Three and a calendar proposal. Stop before Execute, so Google Calendar and Linear stay unchanged.

Decision rule: if tests fail, or Today cannot show a short list and a still-local proposal, drop "the desk stands" from SUPPORTED-in-source to unresolved-at-runtime and pause N1. If that session holds, N1 is the first build slice. A green `tests/runtimeSeparation.test.js` only shows that source text matches the assertions. It is not a substitute for looking at Today.

Cost and risk: local time. The risky click is Execute, which can write to Google Calendar or Linear. The check stops before that click.

## Optional exploration

These need their own scope decision. They are outside N1–N5.

- Executive Workspace Mode: assistants, shared records, a policy book, delegation, and the mail, chat, and file connectors named in `docs/executive-operating-system.md`. The implementation note already marks them unbuilt. Value hypothesis: a leader and helpers share one governed office. Risk: it replaces the product the manual is teaching.
- Unifying the architecture's Commitment object with `daily_commitments`. Today's Three can keep its plain name while the tables differ.
- Audio reminder synthesis. Flags exist; the scheduler tick that was read does not speak.
- Automatic meeting prep from calendar events. Meeting rows are manual capture, per the implementation note.
- Renaming the internal `PillarBriefLockup` helper. The accessible name already says Pillar Time.

## Preparatory readings

Formal D5 did not run. There is no `ready_for_lenses` checkpoint, because that checkpoint would have to bind one Roman Bridge packet, and both packets are valid. The notes below are four sequential passes by the same writer (`bc-134e3724-e7e4-4ffa-863d-2f2b6ee114e7`). They are not four independent agents. A self-check is not an independent review.

Mason. The reliable path is the local server, the SQLite day tables, Today, and the narrow executor. Workspace services would add complexity the tables do not support. Smallest slice is the desktop notification the scheduler already knows it lacks. Keep authorization on the approve-then-execute path.

Playmaker. Today already tells the truth that suggestions are offerings. The useful move is to show a skipped desktop reminder as "saved, not pinged" until N1 lands, so the switch does not look like a promise. Do not add points, streaks, or a new game loop. Agency stays on Approve and Execute.

Schoolteacher. See Today, hear that this is one person's day. See Today's Three and a waiting approval, hear that a yes comes before a send. See the old-name setup guide, hear that some pages still use the previous name. Hiding the approval step to sound simpler would be misleading.

Shopkeeper. The value in one sentence, from the manual: the day has a place to live so the person's head does not. The source identifies one local user, not a market. Whether anyone feels that value is NOT_TESTED. No customer count is claimed.

Material constraints kept in this brief: quiet-by-default reminders, the narrow allowlist, one local user, workspace held as exploration, and papers that tell the truth.

## Open decisions

| ID | Kind | Packet-material | Question |
| --- | --- | --- | --- |
| aim-sentence | delegated decision | yes | Which purpose-test sentence stands, or what replaces both? |
| next-slice | value tradeoff | yes | Finish the personal desk, or commission Executive Workspace Mode as new work? |
| canonical-packet | missing fact about authority | yes | Which validated packet must later stages bind: `47ba82` or `76dfa1e4`? |

These three are on the Visual Studio cards. Smaller copy inside N2, such as whether historical release notes stay untouched, can travel with the desk slice once the three decisions are made.

Disagreement between the two packets is wording, not a contradictory grade. Both grade the desk as the thing to test and the shared office as unbuilt. Both leave tests NOT_TESTED.

## Evidence and coverage

Inventory helper exit 0. Coverage `complete_with_declared_exclusions`. 294 files. Omissions: `.env.example` and `.npmrc` (credential-like names, contents not read), `.git`, `package-lock.json`, `src-tauri/Cargo.lock`, `public/assets/generated`, `vendor`. The language table is the helper's: Markdown 173 files, JavaScript 19 files / 17544 lines, Rust 3 files / 559 lines. `git_ref_verified` is false inside the helper because the script does not check git. Git identity is the `rev-parse` pin above.

Read for this brief: `README.md`, `package.json`, `docs/USER_MANUAL.md` opening, `docs/pillar-time-implementation.md`, `SECURITY.md`, `docs/setup-guide.md` opening, `THIRD_PARTY_NOTICES.md` opening, `server/timeEngine.js` ranking and calendar defaults, `server/index.js` scheduler tick, approval execute route, port, and model constant, `src/main.jsx` nav, Today, onboarding profile, lockup, `src-tauri/tauri.conf.json`, `src-tauri/src/lib.rs` port binding. UX-readiness bodies, older release notes, the rest of the two large sources, `vendor/`, and live tests were not read or run.

Both RBM manifest digests were checked before use: `47ba82` is `7cb38cc0c48fbd86a9064b9b814165f93a5c0ba8e1939a569d5ee7f8a440311f`; `76dfa1e4` is `7a3f118fabb767b09df13ff756eeec5aeb96b4605cda54ddd9270ba90809b16a`. Validation result: ok, internal coherence only. That is not a human signature. Source drift between those packets and this commit: none on the inventory fingerprint. No focused re-review of changed product conclusions was required. The block is the unchosen packet, not a changed tree.

## Gate board

| Gate | Status | Why |
| --- | --- | --- |
| D0 Intake | PASS | Target, workshop mode, and research-only authority recorded |
| D2 Source | PASS | Clean pin `61e576afec97d07a1601ae10166a6d5bc16f602f` |
| D1 One packet | BLOCKED | Two valid 1.1.0 packets, neither attested |
| D3 Inventory | PASS | Helper exit 0, same fingerprint as both packets |
| D4 Brief | BLOCKED | This conditional brief is saved; it is not an ingested single-run inheritance |
| D4a Creative sign-off | NOT_RUN | Workshop mode |
| D5 Four lenses | NOT_RUN | No ready_for_lenses checkpoint; sequential notes only |
| D6–D8 Synthesis, sealed review, feedback | NOT_RUN | They depend on D1 and D5 |
| D6c First view | NOT_RUN | HTML was rendered offline. Browser check NOT_RUN by the cost guardrail. A file is not proof anyone viewed it |
| D9 Handoff of the actual state | PASS | Incomplete on purpose. Not a sealed planning packet |
| D10 RBM draft update | BLOCKED | PR 170 and PR 171 both match; this skill does not guess |
| D10 This stage's draft | Authorized by the dispatch | Design documents on `renaissance/davinci/20261211T220737Z-davinci-pillar-time` only |

Checkpoint stage: `blocked`. Readiness: `ready_for_discussion`. Not `ready_for_planning`. Not implementation authority. Fresh-reader test: NOT_RUN. This skill release is a pilot candidate.

## Next human decision

Pick the aim sentence, the slice, and the canonical packet on the amber cards, or write a replacement. Brunelleschi should wait for those three answers before planning.
