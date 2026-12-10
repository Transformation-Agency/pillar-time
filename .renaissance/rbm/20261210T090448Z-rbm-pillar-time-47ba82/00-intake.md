# Intake

- run_id: 20261210T090448Z-rbm-pillar-time-47ba82
- skill: roman-bridge-method-bot 1.1.0
- skill commit read: a95caa25570067ee5220822680ec3cabfb48aade (jedisherpa/renaissance-skills)
- skill package sha256 prefix supplied by the dispatch: 9964141ec030
- skill checksum grade: NOT_TESTED (the prefix was not recomputed here)

## Target

- requested: Transformation-Agency/pillar-time
- normalized: owner Transformation-Agency, repo pillar-time, url https://github.com/Transformation-Agency/pillar-time
- normalizer: scripts/normalize_target.py exit 0 for both `Transformation-Agency/pillar-time` and `https://github.com/Transformation-Agency/pillar-time`
- normalizer flags: access_verified false, ref_verified false (the normalizer does not prove access)
- requested ref: none; default branch is the scope
- scope: repository root
- mode: sanctum
- full council: not requested

## Publication asked for

The dispatch orders research documents on feature branch `renaissance/rbm/20261210T090448Z-rbm-pillar-time-47b` and a draft pull request for human review. It does not contain the literal token `publish_consent: yes`. This run treats that draft-PR sentence as bounded pr-branch consent for this ledger only. Merge, deploy, and default-branch writes stay unauthorized.

## Output location deviation

The skill's default ledger lives outside the researched tree, and `inventory.py` refuses an output directory inside the source tree. The dispatch requires `.renaissance/rbm/20261210T090448Z-rbm-pillar-time-47ba82/`. Inventory therefore wrote to `/tmp/rbm-inventory-out` while the product tree was still clean. `ledger.py add` then copies those bytes into the dispatch directory. `ledger.py init` was not used to mint a second run id, because the dispatch already fixed this run id. `run.json` uses schema 1.1.0 fields for that id. Later pages use `ledger.py add`. Seal and verify use the helper.

## What this intake does not grant

No product repair, no dependency install, no repository test script, no UI session, no merge, no deploy, no messages to people. Humans attest. Agents do not ratify.
