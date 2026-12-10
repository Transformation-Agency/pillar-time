# Source binding

- source kind: local-git
- connector role: corroboration of repository metadata and the `main` SHA; the connector read is not a clone
- repository: Transformation-Agency/pillar-time
- requested ref: none supplied; default branch `main` used
- resolved commit: 61e576afec97d07a1601ae10166a6d5bc16f602f
- tag at that commit: v0.2.8
- commit subject: Release v0.2.8
- commit author: rhh4x0r
- commit time: 2026-07-01T19:33:04Z
- signature: unsigned, as returned by the connector
- local HEAD equals origin/main: yes
- local HEAD equals connector main SHA: yes
- dirty at bind time: no
- untracked at bind time: none (`git status --porcelain` empty)

## What is bound

File bytes read in this run, including the inventory fingerprint, are from this clean checkout of `61e576afec97d07a1601ae10166a6d5bc16f602f`. Research files added afterward under `.renaissance/` are ledger output. They are not part of the product source identity and were not present when inventory ran.

## What is not claimed

- The inventory helper sets `git_ref_verified` to false by design. Git identity in this page is from git and the GitHub branch read, not from the snapshot fingerprint.
- Snapshot fingerprint `fc3341ff536dc9cf0c771b8f93f716164a8fb2daa1cf1f5f903feac3c5e7b764` identifies included bytes and declared omissions. It is not a Git commit.
- This working tree after the ledger commit is not the product commit. The product pin remains `61e576afec97d07a1601ae10166a6d5bc16f602f`.
