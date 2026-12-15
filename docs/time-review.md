# Private planning and reviewed excerpts

The planner reads selected calendars. It never writes events, even from old approvals. Existing broad grants are not changed by an upgrade. New OAuth requests ask for read access. Empty, partial and unavailable reads are different outcomes. The planner handles one shift, including overnight shifts. Ambiguous clock changes, incomplete pagination, and missing boundaries withhold suggestions. Anonymous busy intervals are read again before saving a report with suggestions. Reopen Today for current options. A report or an entry in history does not reserve time.

Choose up to three goals in Planner and assign local tasks, or accept commitments in Today. A task revision requires renewed acceptance. Goal matching is explicit. Inferred priorities, recurring items and imported project work cannot generate a time block. Manual commitments without a task use 30 minutes. Previously unreviewed reports are held in history. The original records remain on disk.

## Optional models

No text generation, automated podcast transcription or model review by default. Scheduled reports use deterministic source extracts. The day plan stays private. The existing paired Telegram delivery for intelligence requires a reviewed model selection. Voice and manual transcription are separate features. Generated brief content is restricted to attributed full summaries. Unusable drafts fall back to labeled extracts without feeding a rejected draft into another model.

A manual request must opt in. Operators also set PILLAR_TIME_REVIEW_POLICY to jev or jev+clef and provide PILLAR_TIME_JEV_GATEWAY_API_KEY on the server. Jev is a hosted System One choice reviewer. The second policy additionally needs PILLAR_TIME_CLEF_URL (HTTPS on a distinct origin), PILLAR_TIME_CLEF_MODEL (clef family) and optionally PILLAR_TIME_CLEF_TOKEN. That runtime must return its model, invocation id and exactly one typed choice per question. No automatic downgrade. Custom writers cannot participate in hosted review.

Each of issue selection, ownership, preparation and critique uses one writer and one or two reviewers. At most 12 dispatches per run, three per onboarding request. Each attempt is counted under a random scope in the audit log. Receipts store digests, policy, identities and outcomes, not source text. These are dispatch counts, not reconciled token costs. Each review checks the candidate against only its evidence. Calendar advice is constrained to advisory labels and cannot affect availability or approval. The server rechecks input revisions and the reviewed candidate before promotion. An integrity digest detects edits, not a malicious database administrator.

Run node --test tests/*.test.js with Node 24. The transport tests use synthetic responses. Real hosted acceptance, packaging and OAuth flows require separate checks.
