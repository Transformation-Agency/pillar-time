# Source binding

- Source kind: `local-git`, cross-checked with connector metadata.
- Not a connector-only tree, not an uploaded snapshot, and not a clone created by this run.
- Repository: `Transformation-Agency/pillar-time`
- Resolved commit: `61e576afec97d07a1601ae10166a6d5bc16f602f`
- GitHub commit tree: `a86531b172de5d6646a76dcbea04b8c3e968585c`
- Default branch: `main`, same SHA as `HEAD` at bind time
- Release tag on that commit: `v0.2.8`
- Working tree at bind and inventory time: clean
- Scope: `/workspace` repository root

The inventory helper sets `git_ref_verified` to false because that script does not check git. That field is not a finding that the commit check failed. The git and GitHub checks are recorded in `00b-preflight.md`.

Research files under `.renaissance/` were added after inventory. They are not part of the product snapshot whose fingerprint is in `02-inventory.json`.

Commit signature: GitHub reported the commit unsigned. This binding does not treat it as a signed release.
