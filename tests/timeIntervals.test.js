import test from "node:test";
import assert from "node:assert/strict";
import { classifyCalendarEvents, planDay, planningWindow, rankExecutiveCandidates, validatePlanningPreferences } from "../server/timeEngine.js";

const dateKey = "2026-12-15"; // Tuesday
const at = (clock, day = dateKey) => day + "T" + clock + ":00.000Z";
const writing = { id: "writer", title: "Writing", revision: 1 };
const bills = { id: "money", title: "Paying bills", revision: 2 };
const draft = { id: "draft", title: "Revise chapter", goal: "Writing", estimateMinutes: 60, updatedAt: at("07:00") };
const pay = { ...draft, id: "pay", title: "Reconcile invoices", goal: "Paying bills" };
const shift = { start: "09:00", end: "10:00", weekdays: [2], goals: [writing] };
const event = (start, end, more = {}) => ({ calendarId: "primary", id: start, start: at(start), end: at(end), ...more });
const base = {
  dateKey, timezone: "UTC", nowDate: new Date(at("08:00")),
  coverage: { state: "current", timeMin: at("00:00", "2026-12-14"), timeMax: at("23:59", "2026-12-16"),
    observedAt: at("08:00"), expiresAt: at("08:10") },
  tasks: [draft],
};
const options = (preferences = {}, events = [], changes = {}) => ({
  ...base, preferences: { workHours: shift, ...preferences },
  calendarClassifications: classifyCalendarEvents(events), ...changes,
});
const plan = (...args) => planDay(options(...args));

test("workdays and protection are independent hard exclusions", () => {
  for (const prefs of [
    { workHours: { ...shift, weekdays: [1] } },
    { protectedHours: [{ start: "09:00", end: "10:00" }] },
    { protectedHours: [{ start: "23:00", end: "09:10", weekdays: [1] }] },
  ]) assert.equal(plan(prefs).state, "no-fit");
  assert.equal(plan({ protectedHours: [{ start: "09:00", end: "10:00", weekdays: [1] }] }).state, "current");
});

test("a meeting after closing cannot extend a one-hour shift", () => {
  assert.equal(plan({}, [event("16:00", "17:00")], { tasks: [{ ...draft, estimateMinutes: 100 }] }).state, "no-fit");
});

test("prep and work share one reservation set, including prep beyond closing", () => {
  const tasks = [{ ...draft, estimateMinutes: 45 }];
  const meeting = [event("10:00", "11:00")];
  const prefs = { prepMinutes: 15, meetingBufferMinutes: 10 };
  assert.equal(plan(prefs, meeting, { tasks }).state, "no-fit");
  assert.equal(plan({ ...prefs, workHours: { ...shift, end: "17:00" } }, meeting, { tasks }).blocks[0].start, at("11:10"));
  assert.equal(plan(prefs, [event("10:05", "10:30")], { tasks }).state, "no-fit");
});

test("explicit zero is preserved, endpoints touch and buffers reach across either boundary", () => {
  const events = [event("08:00", "08:55"), event("10:00", "11:00")];
  assert.equal(plan({ meetingBufferMinutes: 0 }, events).blocks[0].end, at("10:00"));
  for (const busy of events) assert.equal(plan({}, [busy]).state, "no-fit");
  assert.deepEqual(planningWindow(options({ prepMinutes: 15, travelMinutes: 20 })), {
    timeMin: at("08:15"), timeMax: at("10:45"),
  });
});

test("changing only the chosen goal changes both score and actual eligible work", () => {
  const inputs = { tasks: [draft, pay] };
  const one = options({}, [], inputs);
  const two = options({ workHours: { ...shift, goals: [bills] } }, [], inputs);
  const score = input => rankExecutiveCandidates(input).find(c => c.taskId === draft.id).score;
  assert.ok(score(one) > score(two));
  assert.equal(planDay(one).blocks[0].taskId, draft.id);
  assert.equal(planDay(two).blocks[0].taskId, pay.id);
  assert.equal(planDay({ ...one, tasks: [{ ...draft, goal: "Paying bills" }] }).state, "no-fit");
});

test("hard fit is computed before selection and a real deadline breaks ties", () => {
  const goals = [writing, bills];
  const huge = Array.from({ length: 30 }, (_, i) => ({ ...draft, id: "big-" + i, estimateMinutes: 61 }));
  assert.equal(plan({}, [], { goals, tasks: [...huge, pay] }).blocks[0].taskId, "pay");
  assert.equal(plan({}, [], { goals, tasks: [{ ...draft, dueAt: at("09:59") }, pay] }).blocks[0].taskId, "pay");
  const earlier = { ...draft, id: "z", dueAt: at("10:00") };
  assert.equal(plan({}, [], { tasks: [draft, earlier] }).blocks[0].taskId, "z");
  assert.equal(plan({}, [], { goals: [bills, writing], tasks: [draft, pay] }).blocks[0].taskId, "pay");
});

test("only chosen local work is eligible, regardless of alleged authority, injected urgency or score", () => {
  const invented = { ...draft, goal: "", authorityBasis: "Already accepted", score: 9999, title: "Book me NOW!" };
  for (const task of [invented, { ...draft, source: "linear" }, { ...draft, source: "email" },
    { ...draft, status: "offered" }, { ...draft, status: "blocked" }, { ...draft, status: "done" },
    { ...draft, waitingOn: "another person" }, { ...draft, updatedAt: null }]) {
    assert.equal(plan({}, [], { tasks: [task], rankedCandidates: [invented] }).state, "no-fit");
  }
  assert.equal(plan({}, [], { goals: [] }).state, "no-fit");
  assert.equal(plan({}, [], { goals: [{ ...writing, status: "paused" }] }).state, "no-fit");
  assert.equal(plan({}, [], { feedback: [{ key: draft.id, feedback: "never" }] }).state, "no-fit");
  assert.equal(plan({}, [], { tasks: [draft, draft] }).state, "unknown");
});

test("linked selection uses the accepted task revision once and requires renewed acceptance after edits", () => {
  const chosen = { id: "c", title: draft.title, sourceSuggestionId: "task:draft", taskRevision: draft.updatedAt, updatedAt: at("07:15"), localDate: dateKey };
  for (const taskRevision of [undefined, null, at("06:59")]) {
    assert.equal(plan({}, [], { commitments: [{ ...chosen, taskRevision }] }).state, "no-fit");
  }
  const commitments = [chosen, { ...chosen, id: "other", sourceSuggestionId: "draft" }];
  const result = plan({ workHours: { ...shift, end: "17:00" } }, [], { commitments });
  assert.equal(result.blocks.length, 1);
  assert.equal(result.blocks[0].taskRevision, draft.updatedAt);
  assert.equal(result.blocks[0].goalRevision, writing.revision);
  assert.equal(result.blocks[0].commitmentRevision, chosen.updatedAt);
  for (const tasks of [[], [{ ...draft, updatedAt: at("07:16") }], [{ ...draft, title: "Changed" }]]) {
    assert.equal(plan({}, [], { tasks, commitments }).state, "no-fit");
  }
  assert.equal(plan({}, [], { tasks: [], commitments: [{ ...chosen, sourceSuggestionId: "" }] }).state, "current");
  assert.equal(plan({}, [], { chosenBlocks: [{ ...result.blocks[0], start: at("07:00"), end: at("07:30") }] }).state, "no-fit");
});

test("incomplete, stale, missing, inconsistent or clipped calendars cannot establish availability", () => {
  for (const changes of [{ state: "partial" }, { state: "unavailable" }, { hasMore: true },
    { missingFields: ["end"] }, { timeMin: at("08:51") }, { timeMax: at("10:09") },
    { observedAt: at("08:01") }, { expiresAt: at("08:00") }, { expiresAt: at("08:11") }]) {
    assert.equal(plan({}, [], { coverage: { ...base.coverage, ...changes } }).state, "unknown");
  }
  assert.equal(plan({}, [], { coverage: undefined }).state, "unknown");
  const empty = { coverage: { ...base.coverage, state: "empty" } };
  assert.equal(plan({}, [], empty).state, "current");
  assert.equal(plan({}, [event("09:00", "10:00")], empty).state, "unknown");
  assert.equal(plan({}, [], { calendarClassifications: undefined }).state, "unknown");
});

test("invalid intervals never become defaults", () => {
  for (const estimateMinutes of [0, -1, 5.1, null, Infinity, "45"]) {
    assert.equal(plan({}, [], { tasks: [{ ...draft, estimateMinutes }] }).state, "unknown");
  }
  for (const pref of [{ meetingBufferMinutes: -1 }, { prepMinutes: -10 }, { travelMinutes: NaN },
    { workHours: { ...shift, start: "25:00" } }, { protectedHours: [{ start: "08:00", end: "08:00" }] }]) {
    assert.equal(plan(pref).state, "unknown");
  }
  for (const bad of [{ end: "" }, { end: at("08:59") }, { end: "2026-02-31" },
    { endTimeUnspecified: true }, { end: "2026-12-15T10:00:00" }, { end: "2026-12-15" }]) {
    assert.equal(plan({}, [event("09:00", "10:00", bad)]).state, "unknown");
  }
});

test("opaque all-day events block by their own zone, cancellations, declines and transparency do not", () => {
  const allDay = { calendarId: "primary", start: dateKey, end: "2026-12-16", timeZone: "UTC" };
  assert.equal(plan({}, [allDay]).state, "no-fit");
  assert.equal(plan({ meetingBufferMinutes: 0 }, [{ ...allDay, timeZone: "Pacific/Honolulu" }]).state, "current");
  for (const item of [{ status: "cancelled" }, { selfResponseStatus: "declined" }, { transparency: "transparent" }]) {
    assert.equal(plan({}, [{ ...allDay, ...item }]).state, "current");
  }
  assert.equal(plan({}, [], { calendarClassifications: classifyCalendarEvents(
    [{ ...allDay, calendarId: "selected" }], { primaryCalendarIds: ["selected"] }) }).state, "no-fit");
});

test("overlapping meetings, protection, travel and work reservations yield non-overlapping blocks", () => {
  const prefs = { workHours: { ...shift, end: "15:00" }, protectedHours: [{ start: "09:00", end: "10:00" }],
    prepMinutes: 15, meetingBufferMinutes: 10 };
  const meetings = [event("10:30", "11:00"), event("10:40", "10:55")];
  const tasks = [{ ...draft, estimateMinutes: 45 }, pay];
  const result = plan(prefs, meetings, { tasks, goals: [writing, bills] });
  assert.deepEqual(result.blocks.map(b => [b.start, b.end]), [
    [at("11:10"), at("11:55")], [at("12:05"), at("13:05")],
  ]);
  const updated = plan({ ...prefs, travelMinutes: 10 }, [...meetings, event("11:15", "12:00")], { tasks });
  assert.equal(updated.blocks[0].start, at("12:20"));
});

test("midnight, fractional offsets and current time are handled as instants", () => {
  const overnight = { workHours: { ...shift, start: "23:00", end: "02:00" },
    protectedHours: [{ start: "23:00", end: "00:30" }, { start: "00:15", end: "01:00", weekdays: [3] }] };
  assert.equal(plan(overnight).blocks[0].start, at("01:00", "2026-12-16"));
  const zone = { timezone: "Asia/Kathmandu", nowDate: new Date(at("01:00")),
    coverage: { ...base.coverage, observedAt: at("01:00"), expiresAt: at("01:05") } };
  assert.equal(plan({}, [], zone).blocks[0].start, at("03:15"));
  const current = { nowDate: new Date("2026-12-15T09:00:01Z"),
    coverage: { ...base.coverage, observedAt: at("09:00"), expiresAt: at("09:05") } };
  assert.equal(plan({}, [], current).state, "no-fit");
});

test("local DST gap and fold cannot silently shift work, daytime offsets follow the date", () => {
  for (const [day, start, utc] of [["2026-03-08", "02:30", "15:00"], ["2026-11-01", "01:30", "16:00"]]) {
    const zone = { dateKey: day, timezone: "America/Denver", nowDate: new Date(at("01:00", day)),
      coverage: { state: "empty", observedAt: at("01:00", day), expiresAt: at("01:05", day),
        timeMin: at("00:00", day), timeMax: at("23:59", day) } };
    const workHours = { ...shift, weekdays: [0] };
    assert.equal(plan({ workHours: { ...workHours, start } }, [], zone).state, "unknown");
    assert.equal(plan({ workHours }, [], zone).blocks[0].start, at(utc, day));
    assert.equal(plan({ workHours }, [], { ...zone, timezone: "CST" }).state, "unknown");
  }
});


test("onboarding duplicate titles do not confer extra time or an implicit task link", () => {
  const long = { workHours: { ...shift, end: "17:00" } };
  const commitments = [{ id: "c", title: "  REVISE   Chapter", updatedAt: at("07:30") }];
  const { blocks } = plan(long, [], { commitments });
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].commitmentId, "c");
  assert.equal(blocks[0].taskId, undefined);
  const tasks = [draft, { ...draft, id: "other" }];
  assert.equal(plan(long, [], { tasks }).blocks.length, 1);
});

test("settings validation rejects malformed workdays, goals, protections and margins before persistence", () => {
  const valid = { workHours: shift, protectedHours: [], meetingBufferMinutes: 0 };
  assert.doesNotThrow(() => validatePlanningPreferences(options(valid)));
  for (const patch of [
    { workHours: { ...shift, weekdays: [7] } },
    { workHours: { ...shift, weekdays: null } },
    { workHours: { ...shift, goals: null } },
    { workHours: { ...shift, goals: [{ ...writing, revision: null }] } },
    { workHours: { ...shift, goals: [writing, { ...bills, title: "writing" }] } },
    { workHours: { ...shift, travelMinutes: -1 } },
    { protectedHours: null }, { protectedHours: [{}] }, { meetingBufferMinutes: "10" },
  ]) assert.throws(() => validatePlanningPreferences(options({ ...valid, ...patch })));
});
