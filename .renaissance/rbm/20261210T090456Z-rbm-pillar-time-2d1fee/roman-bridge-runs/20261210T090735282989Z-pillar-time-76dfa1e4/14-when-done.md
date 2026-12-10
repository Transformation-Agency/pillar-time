# When it is done — combined letter

Sanctum scope: one letter using four viewpoints together. Separate Architect, Operator, Historian, and Child-advocate letters: NOT_RUN. No separate agents were available, and full mode was not requested. Future sentences below are proposals, not evidence that the app already behaves that way.

## What already stands

A person can open a desktop shell named Pillar Time. The shell is meant to start a local backend on port 42818 and show a React app whose first page is Today. Behind that page is a SQLite file, `pillar-time.sqlite`, holding tasks, commitments, reminders, reviews, dates, meetings, sources, approvals, and trusted-context rows. Ranking code prefers high-leverage work and can propose calendar blocks. An approval route will create those blocks, or create, update, or comment on Linear issues, and it refuses other actions. Help can send feedback, including a screenshot, to a shared server when the person submits it. Version `0.2.8` is the tagged commit this letter is about.

## What completion of this same desk would look like

Proposal: the same app, still one person and still local, would tell the truth in every paper. The security note and the setup guide would say Pillar Time, and the model name in the guide would match the model name in the screen. A reminder that is switched on would reach the desktop, not only a skipped row in the database. The first-run path would teach Today, not a leftover brief setup. A stranger's first launch would not assume two hardcoded calendars. Calendar and Linear approvals would still wait for a yes. The long architecture paper would stay on the shelf as a later building, clearly marked as not this release, until a human commissions that other building.

## Gap that is still in the room

The shared office, the assistant desks, the policy book, and the wider set of connectors are drawn in `docs/executive-operating-system.md` and marked unbuilt in `docs/pillar-time-implementation.md` and on the profile step. Desktop reminder delivery is skipped in `server/index.js`. The encrypted vault named in the architecture was not found in `server/*.js`. Tests and the live window were not exercised in this research.

## Sentence a child can say back

It is a private desk for one person's day, and it is done when that desk tells the truth and asks before it touches the calendar.

## Viewpoint notes

- Architect: the pieces that exist fit the one-person day. The workspace drawing does not have rooms in this tree.
- Operator: local data, a sidecar, an updater manifest, and a narrow approval executor are the maintenance surface. Failure handling for desktop notifications is an explicit skip, not a finished path.
- Historian: the brochure and the code disagree where the README's "Executive Operating System" meets the implementation note's deferral list, and where Pillar Brief still names the security and setup papers. The implementation note agrees with the code more than the architecture's first-production loop does.
- Child-advocate: the user manual already speaks plainly. The onboarding screen still says the shared office is off. Control sits on the approval button for the actions the executor allows.
