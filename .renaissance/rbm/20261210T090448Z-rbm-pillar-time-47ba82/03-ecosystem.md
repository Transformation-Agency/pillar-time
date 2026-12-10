# Ecosystem brief

## 1. Identity

Public repository Transformation-Agency/pillar-time. Default branch `main` at commit `61e576afec97d07a1601ae10166a6d5bc16f602f`, tag `v0.2.8`. License text begins "MIT License" and "Copyright (c) 2026 Transformation Agency" (`LICENSE`). Package version and Tauri version are both `0.2.8`.

source: LICENSE, package.json, src-tauri/tauri.conf.json, 00b-preflight.md
confidence: observed

## 2. Declared purpose

README: "Pillar Time is an Executive Operating System derived from Pillar Brief. It combines a canonical executive record, connected systems, and policy-controlled automation. The current build implements the Personal Desktop Mode foundation."

Architecture: "Pillar Time is not primarily a calendar, task manager, reminder app, or AI chat interface. It is an Executive Operating System."

User manual: "Pillar Time helps you decide what matters today, put it on your calendar, and stop carrying the whole plan in your head."

Implementation note: "Current implementation deliberately does not claim Executive Workspace Mode, multi-user collaboration, autonomous external actions, or completed connector-platform breadth."

source: README.md, docs/executive-operating-system.md, docs/USER_MANUAL.md, docs/pillar-time-implementation.md
confidence: observed

## 3. Domain and problem space

The tree is a local-first day-planning desktop app that still carries an intelligence-brief pipeline from Pillar Brief. A person keeps tasks, today's commitments, reminders, reviews, meetings, sources, and trusted personal facts in SQLite on their own machine, optionally connects Google Calendar, Linear, Telegram, and model providers, and is asked to approve calendar blocks and Linear writes before they leave the machine. A longer architecture document describes a later multi-person workspace with a policy engine and many more connectors.

source: README.md, docs/executive-operating-system.md, docs/pillar-time-implementation.md, server/index.js
confidence: observed

## 4. Who it is for

Personal Desktop Mode is one user on one machine. The architecture also names an executive plus assistants, but the implementation note says not to claim that mode. The user manual addresses a non-programmer, including a 12-year-old reading level, for the daily loop.

source: docs/executive-operating-system.md, docs/pillar-time-implementation.md, docs/USER_MANUAL.md
confidence: observed

## 5. Runtime and platform

JavaScript product code (Express server, React 19 UI in `src/main.jsx`, Vite build) plus a Rust Tauri 2 shell. SQLite uses Node's `node:sqlite` `DatabaseSync`. The desktop sidecar is named `pillar-time-backend` and the shell listens for the backend at `127.0.0.1:42818`. `package.json` scripts include `dev`, `start`, `test` (`node --test tests/*.test.js`), `check` (vite build), and Tauri desktop build scripts. Those scripts were not executed in this run.

source: package.json, server/index.js, src-tauri/tauri.conf.json, src-tauri/src/lib.rs, vite.config.js
confidence: observed

## 6. Adjacent ecosystem

Direct dependencies declared in `package.json`: React, React DOM, Vite, `@vitejs/plugin-react`, Express, lucide-react, `@tauri-apps/api`, `@tauri-apps/plugin-process`, `@tauri-apps/plugin-updater`, `@emnapi/core`, `@emnapi/runtime`. Tauri CLI is a dev dependency. Rust dependencies in `src-tauri/Cargo.toml` include tauri 2 with tray icon, plus notification, autostart, process, and updater plugins.

In-tree connectors and services named by routes and docs: Google Calendar OAuth, Linear personal API key, Telegram bot, OpenAI-compatible and other model providers, Reddit, X fetch, podcast transcription, ElevenLabs TTS, local whisper.cpp speech-to-text, and a feedback POST to a Vercel host in `src/feedbackClient.js`. Release workflows on tag push build macOS and Windows installers and an updater manifest.

source: package.json, src-tauri/Cargo.toml, server/index.js, src/feedbackClient.js, .github/workflows/macos-release.yml, docs/RELEASING.md
confidence: observed

## 7. Paper trail

- README.md — current build is the Personal Desktop Mode foundation on top of the brief pipeline.
- docs/executive-operating-system.md — three layers (record, connected systems, policy-controlled automation) and a ten-step first production loop.
- docs/pillar-time-implementation.md — schema, endpoints, and an explicit deferral list.
- docs/USER_MANUAL.md — plain-language daily routine centered on Today and approval.
- docs/trusted-context-architecture.md — stable personal context as a bounded stack, not a memory dump.
- docs/trusted-context-implementation-plan.md — personal-desktop slice of that stack; says baseline tests passed before that work. This run did not re-run them.
- docs/setup-guide.md — still titled "Pillar Brief Setup Guide".
- SECURITY.md — still opens "Pillar Brief is a local-first personal briefing app."
- docs/release-notes/v0.2.8.md — Help menu feedback to the issue tracker.
- docs/RELEASING.md — tag `vX.Y.Z` triggers signed desktop release.
- No root VISION, PHILOSOPHY, ROADMAP, CHARTER, or AGENTS.md was present. No issue or pull-request templates were in `.github/`.

source: the paths above
confidence: observed

## 8. What we did not read

Cap for the vision walk is 200 files. Full reads were the root README, manifests, license head, security file, setup guide, architecture, implementation note, user-manual opening, trusted-context opening, release note v0.2.8, releasing head, Tauri config, and selected server and UI regions. Most of the 170 markdown files are UX-readiness notes and earlier release notes; those bodies were not read. `server/index.js` and `src/main.jsx` were not read line by line. `vendor/` (including the whisper model) was excluded by inventory and not opened. `.env.example` and `.npmrc` were omitted by the inventory name filter; the example file was inspected only far enough to see empty key names and one commented OAuth client id, which is not copied here. Open GitHub issues (count 11) were not read. Tests were not executed.

source: 02-inventory.md, this run's file reads
confidence: observed
