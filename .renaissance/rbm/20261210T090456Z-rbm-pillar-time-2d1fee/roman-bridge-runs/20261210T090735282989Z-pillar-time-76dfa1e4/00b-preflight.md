# Preflight

Access method: GitHub connector reads (`get_repository`, `get_commit`) plus read-only local git (`core.fsmonitor` disabled). No clone was performed in this run. No token was requested.

Retrieval window: 2026-12-10, this run, before inventory. Ledger `created_utc` is `2026-12-10T09:07:35.282989+00:00`.

## Connector result

| Field | Value |
| --- | --- |
| full_name | Transformation-Agency/pillar-time |
| visibility | public |
| private | false |
| default_branch | main |
| description | Pillar Time executive operating system desktop foundation |
| license | MIT |
| GitHub language | JavaScript |
| created_at | 2026-06-18T22:15:58Z |
| pushed_at | 2026-07-01T19:33:17Z |
| open_issues_count | 11 (issue bodies not read) |
| html_url | https://github.com/Transformation-Agency/pillar-time |
| result | metadata returned; not a 404 |

`scripts/normalize_target.py Transformation-Agency/pillar-time` returned `kind: github`, `access_verified: false`, `ref_verified: false`. The normalizer does not prove access. The connector read above is the access evidence.

`scripts/normalize_target.py /workspace` returned `kind: local`, `path: /workspace`, `access_verified: false`.

## Local git, read-only

| Check | Result |
| --- | --- |
| HEAD | `61e576afec97d07a1601ae10166a6d5bc16f602f` |
| branch | `renaissance/rbm/20261210T090456Z-rbm-pillar-time-2d1` |
| origin/main | same SHA |
| tag decoration | `v0.2.8` on that commit |
| subject | Release v0.2.8 |
| author | rhh4x0r, `2026-07-01T13:33:04-06:00` |
| porcelain status before inventory | empty |
| remote | `https://github.com/Transformation-Agency/pillar-time` (no userinfo) |

## Commit cross-check

Connector `get_commit` for `61e576afec97d07a1601ae10166a6d5bc16f602f` returned message `Release v0.2.8`, author login `rhh4x0r`, author date `2026-07-01T19:33:04Z`, tree `a86531b172de5d6646a76dcbea04b8c3e968585c`, `verification.verified: false`, `reason: unsigned`.

The local author timestamp and the GitHub UTC timestamp are the same instant.

## Workflows observed, not run

- `.github/workflows/macos-release.yml` — `workflow_dispatch` and tag push `v*`
- `.github/workflows/windows-build.yml` — `workflow_dispatch` and tag push `v*`
- `.github/workflows/publish-updater-manifest.yml` — `workflow_dispatch` and tag push `v*`

No pull-request trigger was seen in those `on:` blocks. That is file evidence, not a statement that GitHub will stay idle.
