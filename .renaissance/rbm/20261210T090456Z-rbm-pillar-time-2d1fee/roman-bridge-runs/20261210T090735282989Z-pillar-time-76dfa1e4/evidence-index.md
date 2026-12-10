# Evidence index — 20261210T090735282989Z-pillar-time-76dfa1e4

| id | claim | label | source | notes |
| --- | --- | --- | --- | --- |
| E-001 | Public repo, default branch main, description names an executive operating system desktop foundation | SUPPORTED | connector get_repository | 2026-12-10 |
| E-002 | Pinned commit 61e576afec97d07a1601ae10166a6d5bc16f602f is Release v0.2.8 and matches origin/main | SUPPORTED | local git and get_commit | unsigned |
| E-003 | Working tree was clean before inventory | SUPPORTED | git status porcelain empty | before .renaissance files |
| E-004 | Inventory completed with declared exclusions | SUPPORTED | 02-inventory.json | fingerprint fc3341ff536dc9cf0c771b8f93f716164a8fb2daa1cf1f5f903feac3c5e7b764 |
| E-005 | Current build claims the personal desktop foundation | SUPPORTED | README.md | quote in context pack |
| E-006 | User manual purpose is decide what matters today | SUPPORTED | docs/USER_MANUAL.md | lines 9, 55-58 |
| E-007 | Workspace mode is specified and also marked unbuilt | SUPPORTED | docs/executive-operating-system.md; docs/pillar-time-implementation.md; src/main.jsx | historian rupture, recorded by the authors |
| E-008 | UI opens on Today and lists Plan, Context, Configure, System | SUPPORTED | src/main.jsx | nav constant and hash route |
| E-009 | Local database is pillar-time.sqlite via node:sqlite; default port 42818 | SUPPORTED | server/index.js | lines 9, 71, 8516 |
| E-010 | Desktop shell product is Pillar Time 0.2.8, id com.pillartime.desktop | SUPPORTED | src-tauri/tauri.conf.json; src-tauri/Cargo.toml | short description says time-management agent |
| E-011 | Approval execute allowlist is calendar blocks and Linear create, update, comment | SUPPORTED | server/index.js | other actions unsupported |
| E-012 | Desktop reminder text is skipped pending Tauri notification wiring | SUPPORTED | server/index.js | explicit error string |
| E-013 | Security and setup docs still say Pillar Brief | SUPPORTED | SECURITY.md; docs/setup-guide.md | setup guide model gpt-5.4-mini |
| E-014 | UI default OpenAI model is gpt-4.1 | SUPPORTED | src/main.jsx | disagrees with setup guide |
| E-015 | defaultPrimaryCalendarIds hardcodes two email calendar ids | SUPPORTED | server/timeEngine.js | line 12 |
| E-016 | Feedback client defaults to https://project-cw1bz.vercel.app | SUPPORTED | src/feedbackClient.js | user-initiated send |
| E-017 | promo/ scripts have no promo directory | SUPPORTED | package.json; directory listing | |
| E-018 | No vault string in server JavaScript | SUPPORTED | search of server/*.js | not a whole-repo proof |
| E-019 | Test files exist | SUPPORTED | tests/*.test.js | four files |
| E-020 | Tests passed or the UI was exercised | NOT_TESTED | this run | research-only; no npm, no browser |
| E-021 | Four independent agents reviewed the tree | CONTRADICTED | this run | one sanctum seat |
| E-022 | Human attested the aim | NOT_TESTED | no attestation record | agents do not ratify |
| E-023 | Skill package sha256 matches 9964141ec030 | UNKNOWN | dispatch text only | helpers were fetched from commit a95caa25570067ee5220822680ec3cabfb48aade |
