# Ecosystem brief

## 1. Identity

Public GitHub repository `Transformation-Agency/pillar-time`, default branch `main`, pinned commit `61e576afec97d07a1601ae10166a6d5bc16f602f`, tag `v0.2.8`. License file begins "MIT License" and "Copyright (c) 2026 Transformation Agency".

source: `LICENSE`, `00b-preflight.md`, `01-source.md`
confidence: observed

## 2. Declared purpose

README: "Pillar Time is an Executive Operating System derived from Pillar Brief." The same file says the current build "implements the Personal Desktop Mode foundation."

User manual: "Pillar Time helps you decide what matters today, put it on your calendar, and stop carrying the whole plan in your head."

Architecture: "Pillar Time is not primarily a calendar, task manager, reminder app, or AI chat interface. It is an Executive Operating System."

Implementation note: "Current implementation deliberately does not claim Executive Workspace Mode, multi-user collaboration, autonomous external actions, or completed connector-platform breadth."

source: `README.md`, `docs/USER_MANUAL.md`, `docs/executive-operating-system.md`, `docs/pillar-time-implementation.md`
confidence: observed

## 3. Domain and problem space

The papers describe one person's day: commitments, calendar pressure, reminders, meeting notes, and a source-grounded brief. The architecture paper also describes a later shared workspace for an executive and assistants. The implementation paper says that later system is not this build.

source: `docs/pillar-time-implementation.md`, `docs/executive-operating-system.md`
confidence: observed

## 4. Who it is for

The onboarding copy says "This build is for one local user." The user manual addresses a person who is not a programmer. The architecture paper also names assistants, delegates, and reviewers for a workspace mode that the same onboarding sentence says is not enabled.

source: `src/main.jsx`, `docs/USER_MANUAL.md`, `docs/executive-operating-system.md`
confidence: observed

## 5. Runtime and platform

JavaScript (React, Vite, Express) with a Node sidecar, Rust Tauri shell, and local SQLite through `node:sqlite`. Desktop bundle identifier `com.pillartime.desktop`, product name `Pillar Time`, version `0.2.8`. Default listen port `42818`. Tauri sidecar name `pillar-time-backend`.

source: `package.json`, `server/index.js`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `src-tauri/src/lib.rs`
confidence: observed

## 6. Adjacent ecosystem

Direct package dependencies include React 19, Vite 8, Express 5, Tauri API and updater plugins, and `lucide-react`. In-tree connectors and services named by routes or clients include Google Calendar, Telegram, Linear, OpenAI-compatible and xAI model settings, X, Reddit, podcast transcription, and ElevenLabs-style TTS. A vendored Whisper tree is present and was excluded from the inventory as a vendor directory. Feedback posts, when the person sends it, to a shared HTTP endpoint defaulting to `https://project-cw1bz.vercel.app`.

source: `package.json`, `server/index.js`, `server/linearClient.js`, `src/feedbackClient.js`, `02-inventory.json`
confidence: observed

## 7. Paper trail

- `README.md` — current build is the personal desktop foundation, derived from Pillar Brief.
- `docs/executive-operating-system.md` — full operating-system architecture, including workspace mode.
- `docs/pillar-time-implementation.md` — what this local pass implemented and what it defers.
- `docs/USER_MANUAL.md` — plain-language daily use, opening on Today.
- `docs/setup-guide.md` — still titled as a Pillar Brief setup guide.
- `docs/trusted-context-architecture.md` — context stack for agents; first slice is personal desktop.
- `docs/trusted-context-contracts.md` — contracts (listed, not fully quoted).
- `docs/trusted-context-implementation-plan.md` — phased personal-desktop slice and named deferrals.
- `docs/RELEASING.md`, `docs/release-workflows.md`, `docs/release-notes/v0.2.8.md` — release and the v0.2.8 feedback change.
- `SECURITY.md` — still opens by describing Pillar Brief.
- `docs/ux-readiness/` — many dated pass notes; bodies not read in this walk.
- `docs/ux-readiness-audit-2026-06-24.md` — present; body not read.

source: paths above
confidence: observed

## 8. What we did not read

Inventory omitted `.git`, `vendor`, `public/assets/generated`, `package-lock.json`, `src-tauri/Cargo.lock`, `.env.example`, and `.npmrc` as directory, lockfile, or credential-like names. Bodies of those paths were not opened. `server/index.js` (8551 lines) and `src/main.jsx` (5541 lines) were sampled, not read line by line. GitHub issue bodies were not read. The `docs/ux-readiness/` pass series was listed, not read through. No test command and no UI session ran.

source: `02-inventory.json`, this run's read log
confidence: observed
