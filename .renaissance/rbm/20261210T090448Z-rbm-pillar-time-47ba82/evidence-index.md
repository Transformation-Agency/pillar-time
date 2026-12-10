# Evidence index — 20261210T090448Z-rbm-pillar-time-47ba82

| id | claim | label | source | notes |
| --- | --- | --- | --- | --- |
| E-001 | Repository is Transformation-Agency/pillar-time, public, default branch main | SUPPORTED | connector get_repository, 00b-preflight.md | Retrieved this run |
| E-002 | main and local HEAD are 61e576afec97d07a1601ae10166a6d5bc16f602f, tag v0.2.8, clean tree at bind | SUPPORTED | get_branch; git status and rev-parse | fsmonitor disabled; porcelain empty |
| E-003 | Inventory coverage complete_with_declared_exclusions, exit 0, 294 files, 7 omissions, 0 errors | SUPPORTED | 02-inventory.md, helper exit code | Fingerprint is not a git SHA |
| E-004 | vendor/, .git, public/assets/generated, lockfiles, .env.example, .npmrc omitted by helper rules | SUPPORTED | 02-inventory.json omission list | vendor whisper bytes not inventoried |
| E-005 | README says current build is Personal Desktop Mode derived from Pillar Brief | SUPPORTED | README.md lines 1–7 | |
| E-006 | Architecture file defines an Executive Operating System and a ten-step production loop | SUPPORTED | docs/executive-operating-system.md lines 1–9, 239–254 | |
| E-007 | Implementation note refuses workspace mode, multi-user, autonomous external actions, and full connector breadth | SUPPORTED | docs/pillar-time-implementation.md lines 5–6, 54–61 | |
| E-008 | User manual's fast path is Today, Generate Day Plan, Today's Three, approve calendar actions | SUPPORTED | docs/USER_MANUAL.md lines 1–9, 54–62 | |
| E-009 | UI nav and screens include Today, Planner, Reminders, Reviews, Intelligence, Sources, Documents, Meetings, Linear, Trusted Context, Approvals, Brief Setup, Lenses, Settings, Telegram | SUPPORTED | src/main.jsx lines 48–53, 5519–5536 | |
| E-010 | SQLite time tables and trusted-context tables are created in server/index.js; policies, workspaces, delegations, people, trips tables not found | SUPPORTED | server/index.js CREATE TABLE block; name search in server/ | Search absence is for files searched |
| E-011 | Approval execute handles calendar blocks and Linear create, update, and comment only | SUPPORTED | server/index.js lines 7739–7768 | |
| E-012 | Due desktop text reminders are recorded skipped pending Tauri notification wiring | SUPPORTED | server/index.js lines 4235–4236 | |
| E-013 | SECURITY.md and setup guide still name Pillar Brief | SUPPORTED | SECURITY.md line 3; docs/setup-guide.md line 1 | |
| E-014 | Package and Tauri version are 0.2.8; local port 42818 | SUPPORTED | package.json; src-tauri/tauri.conf.json; src-tauri/src/lib.rs | |
| E-015 | timeEngine ranks by leverage weights and hardcodes two default calendar ids | SUPPORTED | server/timeEngine.js lines 1–12, 44–66 | Addresses not copied into this index |
| E-016 | Test files exist and package.json points test at node --test | SUPPORTED | package.json; tests/*.test.js | |
| E-017 | Test suite passes | NOT_TESTED | package.json script | Script not run |
| E-018 | UI flow works in a browser or packaged app | NOT_TESTED | README dev instructions | No UI session |
| E-019 | The running product is the full architecture operating system | CONTRADICTED | E-006 versus E-007, E-010, E-011 | Brochure and implementation disagree |
| E-020 | No approval executor exists | CONTRADICTED | E-011 | Narrow executor exists |
| E-021 | Desktop reminders are delivered | CONTRADICTED | E-012 | Code records a skip |
| E-022 | Open issue bodies change the gap | UNKNOWN | connector open_issues_count 11 | Bodies not read |
| E-023 | Skill package sha256 begins 9964141ec030 | NOT_TESTED | dispatch text | Commit a95caa25570067ee5220822680ec3cabfb48aade was read; checksum not recomputed |
| E-024 | Human has attested the AIM | NOT_TESTED | 12-aim.md | Agents do not ratify |
| E-025 | Feedback client posts to a Vercel host by default | SUPPORTED | src/feedbackClient.js | Live post NOT_TESTED |
| E-026 | License is MIT, copyright 2026 Transformation Agency | SUPPORTED | LICENSE; connector license field | |
