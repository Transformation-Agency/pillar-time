import { availability, deadline, freeWindows, instant, planningWindow } from "./timeIntervals.js";
export { planningWindow };

export const leverageCategories = ["unblock", "launchRevenue", "leadership", "deadline", "healthFamilyRecovery", "deepWork", "admin"];
export const defaultPrimaryCalendarIds = ["primary"];

export function localDateKey(date = new Date(), timezone = "America/Denver") {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function minutesFromHHMM(value = "09:00") {
  const [h, m] = String(value || "09:00").split(":").map((part) => Number(part));
  return Math.max(0, Math.min(1439, (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0)));
}

export function hhmmFromMinutes(value = 0) {
  const minutes = ((Math.round(value) % 1440) + 1440) % 1440;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function deterministicNumber(seed = "") {
  let hash = 2166136261;
  for (const char of String(seed)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967295;
}

function cleanCalendarId(value = "") {
  return String(value || "").trim().toLowerCase();
}

function parseEventTime(value = "") {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function isDateOnly(value = "") {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
}

function eventMinutes(event = {}) {
  if (!event.start || !event.end || isDateOnly(event.start) || isDateOnly(event.end)) return 0;
  const start = parseEventTime(event.start);
  const end = parseEventTime(event.end);
  if (!start || !end) return 0;
  return Math.max(0, Math.round((end.getTime() - start.getTime()) / 60000));
}

export function classifyCalendarEvents(events = [], options = {}) {
  const primaryIds = new Set((options.primaryCalendarIds || defaultPrimaryCalendarIds).map(cleanCalendarId));
  return (events || []).map((event, index) => {
    const calendarId = cleanCalendarId(event.calendarId || event.sourceCalendarId || event.calendarEmail || "");
    const attendeeStatus = String(event.selfResponseStatus || event.attendeeStatus || "").toLowerCase();
    const organizerEmail = cleanCalendarId(event.organizerEmail || "");
    const isAllDay = isDateOnly(event.start) || String(event.time || "").toLowerCase() === "all day";
    const durationMinutes = eventMinutes(event);
    const isPrimaryCalendar = primaryIds.has(calendarId);
    const isSubscribedCalendar = /holiday|import\.calendar|group\.v\.calendar/i.test(calendarId);
    const isSharedCalendar = !!calendarId && !isPrimaryCalendar;
    const isDeclined = attendeeStatus === "declined" || String(event.status || "").toLowerCase() === "cancelled";
    const isOrganizer = organizerEmail && primaryIds.has(organizerEmail);
    const isAttendee = Array.isArray(event.attendees) ? event.attendees.length > 0 : !!event.attendeeCount;
    const isMine = !isDeclined && (isPrimaryCalendar || attendeeStatus === "accepted" || isOrganizer || !!event.selfAttendee);
    const transparent = event.transparency === "transparent";
    let visibility = "softContext";
    if (isDeclined || transparent) visibility = "ignore";
    else if (isPrimaryCalendar) visibility = "hardBlock";
    else if (isAllDay) visibility = "backgroundContext";
    else if (isMine) visibility = "softContext";
    else if (isSubscribedCalendar) visibility = "backgroundContext";
    const blocksTime = visibility === "hardBlock";
    const confidence = isDeclined ? 0.95 : isPrimaryCalendar || attendeeStatus ? 0.86 : isSharedCalendar ? 0.62 : 0.55;
    return {
      id: event.id || event.htmlLink || `calendar-${index + 1}`,
      title: event.title || event.summary || "Calendar event",
      start: event.start || "",
      end: event.end || "",
      time: event.time || "",
      calendar: event.calendar || "",
      calendarId,
      calendarRole: isPrimaryCalendar ? "primary" : isSubscribedCalendar ? "subscribed" : isSharedCalendar ? "shared" : "unknown",
      isAllDay,
      isTimed: !isAllDay,
      durationMinutes,
      isPrimaryCalendar,
      isSharedCalendar,
      isSubscribedCalendar,
      attendeeStatus: attendeeStatus || "unknown",
      organizerEmail,
      isOrganizer: !!isOrganizer,
      isAttendee: !!isAttendee,
      isMine: !!isMine,
      blocksTime,
      visibility,
      confidence,
      event,
    };
  });
}

// Only the member's saved order or explicit acceptance can confer priority.
// Unselected intake remains visible as a suggestion, regardless of urgency text.
const authoredSources = new Set(["manual", "local", "onboarding", "quick-capture", "context-intake"]);
const openStatuses = new Set(["inbox", "open", "active", "in_progress", "planned", "todo"]);
const validKey = s => typeof s === "string" && s.trim().length > 0;
const validRevision = v => validKey(v) || (Number.isSafeInteger(v) && v > 0);
const titleKey = title => title.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");

export function validatePlanningPreferences(options) {
  const { preferences, timezone } = options;
  if (!Array.isArray(preferences?.workHours?.weekdays)
    || !Array.isArray(preferences.protectedHours)
    || !Number.isInteger(preferences.meetingBufferMinutes)) throw new RangeError("Check your working days and time preferences.");
  planningWindow(options);
  selectedGoals({ preferences });
  for (const goal of preferences.workHours.goals ?? []) deadline(goal.dueAt, timezone);
}

function selectedGoals(input) {
  const { goals = [] } = input.goals === undefined ? input.preferences?.workHours ?? {} : input;
  if (!Array.isArray(goals) || goals.length > 3) throw new RangeError("Check your chosen goals.");
  const keys = new Set();
  for (const goal of goals) {
    if (!validKey(goal?.id) || !validKey(goal.title) || !validRevision(goal.revision)
      || (goal.status !== undefined && !["active", "paused", "retired"].includes(goal.status))
      || keys.has(titleKey(goal.id)) || keys.has(titleKey(goal.title))) throw new RangeError("Choose distinct goals with revisions.");
    keys.add(titleKey(goal.id));
    keys.add(titleKey(goal.title));
  }
  return goals.filter(goal => (goal.status ?? "active") === "active");
}

function chosenWork(input) {
  const { tasks = [], commitments = [], dateKey, timezone } = input;
  const goals = selectedGoals(input);
  const rows = [];
  const byId = new Map();
  for (const task of tasks) {
    if (!validKey(task.id) || byId.has(task.id)) throw new RangeError("Refresh duplicate or missing task IDs.");
    byId.set(task.id, task);
  }
  const accepted = commitments.filter(c => (c.status ?? "active") === "active"
    && (!c.localDate || c.localDate === dateKey) && (!c.timezone || c.timezone === timezone))
    .sort((a, b) => (a.rank ?? 1) - (b.rank ?? 1)).slice(0, 3);
  const linked = new Set();
  const add = (task, commitment, order) => {
    if (task && (!authoredSources.has(task.source ?? "manual") || task.sourceSystem || task.sourceExternalId
        || !openStatuses.has(task.status ?? "inbox") || task.waitingOn || task.completedAt || task.recurrence?.type)) return;
    const chosen = commitment ?? task;
    if (!validKey(chosen.id) || !validKey(chosen.title) || !validRevision(chosen.updatedAt ?? chosen.revision)) return;
    if (commitment?.updatedAt) instant(commitment.updatedAt);
    if (task?.updatedAt) instant(task.updatedAt);
    const goalIndex = goals.findIndex(g => g.id === task?.goal || g.title === task?.goal);
    const goal = goals[goalIndex];
    if (!commitment && !goal) return;
    if (task && !validRevision(task.updatedAt ?? task.revision)) return;
    if (task && commitment) {
      // A commitment carries the task title and acceptance time. A later task
      // revision needs renewed acceptance, even if the label stayed the same.
      if (task.title !== commitment.title || !task.updatedAt || !commitment.updatedAt
          || commitment.taskRevision !== task.updatedAt
          || instant(task.updatedAt) > instant(commitment.acceptedAt ?? commitment.updatedAt)) return;
    }
    if (!commitment && input.feedback?.some(f => f.key === task.id && ["notToday", "never", "incorrect"].includes(f.feedback))) return;
    const minutes = task ? task.estimateMinutes : commitment.estimateMinutes ?? 30;
    if (!Number.isInteger(minutes) || minutes <= 0 || minutes > 1440) throw new RangeError("Check task duration.");
    const limit = Math.min(deadline(task?.dueAt, timezone), deadline(goal?.dueAt, timezone), deadline(commitment?.dueAt, timezone));
    const priority = commitment ? order : accepted.length + goalIndex;
    const reason = commitment ? "You chose this commitment." : "Matches your goal “" + goal.title + "”.";
    rows.push({
      id: (commitment ? "commitment:" : "task:") + chosen.id,
      source: commitment ? "commitment" : "task",
      title: chosen.title, feedbackKey: chosen.id, estimateMinutes: minutes,
      goalId: goal?.id ?? commitment.id, goalRevision: goal?.revision ?? commitment.updatedAt ?? commitment.revision,
      taskId: task?.id, taskRevision: task?.updatedAt ?? task?.revision,
      commitmentId: commitment?.id, commitmentRevision: commitment?.updatedAt ?? commitment?.revision,
      objectiveServed: goal?.title ?? commitment.title, exactNextStep: chosen.title,
      leverageCategory: task?.leverageCategory ?? "admin", score: 100 - priority,
      dueAt: Number.isFinite(limit) ? new Date(limit).toISOString() : null,
      whyThis: reason, reason, tradeoff: "Uses " + minutes + " minutes that would otherwise remain open.",
    });
  };
  for (const [i, commitment] of accepted.entries()) {
    if (!commitment.sourceSuggestionId) {
      add(null, commitment, i);
      continue;
    }
    const key = commitment.sourceSuggestionId.replace(/^task:/, "");
    if (linked.has(key)) continue;
    linked.add(key);
    if (byId.has(key)) add(byId.get(key), commitment, i);
  }
  // Legacy onboarding may have stored a separate unlinked task and
  // commitment with the same title. Suppress repeats, never infer a link.
  const titles = new Set(accepted.filter(c => validKey(c.title)).map(c => titleKey(c.title)));
  for (const task of tasks) {
    if (!linked.has(task.id) && validKey(task.title) && !titles.has(titleKey(task.title))) add(task, null, 0);
  }
  return rows;
}

function compare(a, b) {
  return b.score - a.score || (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999")
    || (a.latestStart ?? Infinity) - (b.latestStart ?? Infinity) || a.id.localeCompare(b.id);
}

// Display-only intake list. Never used as authorization or as a planning input.
export function rankExecutiveCandidates(input = {}) {
  try {
    const chosen = chosenWork(input);
    const included = new Set(chosen.map(c => c.taskId));
    const hidden = new Set((input.feedback ?? []).filter(f => ["notToday", "incorrect", "never"].includes(f.feedback)).map(f => f.key));
    for (const task of input.tasks ?? []) {
      if (included.has(task.id) || hidden.has(task.id) || !openStatuses.has(task.status ?? "inbox")) continue;
      const source = task.source === "linear" ? "linear" : "task";
      chosen.push({
        id: source + ":" + task.id, taskId: task.id, taskRevision: task.updatedAt ?? task.revision,
        title: task.title, source, feedbackKey: task.id, estimateMinutes: task.estimateMinutes,
        leverageCategory: task.leverageCategory, score: 0,
        whyThis: "Unassigned suggestion. Choose a goal or accept the task to plan it.",
        exactNextStep: "Review this task.", reason: "Unassigned suggestion.",
      });
    }
    return chosen.sort(compare);
  } catch {
    return [];
  }
}

export function rankActions(candidates = [], feedback = [], goals = []) {
  return rankExecutiveCandidates({ tasks: candidates, feedback, goals });
}

function fit(candidate, windows) {
  const limit = candidate.dueAt ? instant(candidate.dueAt) : Infinity;
  const duration = candidate.estimateMinutes * 60000;
  const possible = [];
  for (const window of windows) {
    const start = Math.ceil(window.start / 60000) * 60000;
    const latestStart = Math.min(limit, window.end) - duration;
    if (start <= latestStart) possible.push({ start, end: start + duration, latestStart });
  }
  return possible;
}

export function planDay(input = {}) {
  try {
    const options = { ...input, nowDate: input.nowDate ?? new Date() };
    const available = availability(options);
    let windows = available.windows;
    const blocks = [];
    const rankedCandidates = [];
    const reserved = new Set((options.chosenBlocks ?? []).flatMap(b => [b.sourceCandidateId, b.taskId, b.commitmentId]).filter(Boolean));
    const reservedTitles = new Set((options.chosenBlocks ?? []).filter(b => validKey(b.exactNextStep ?? b.title)).map(b => titleKey(b.exactNextStep ?? b.title)));
    const work = chosenWork(options);
    // Compute hard feasibility first. After each reservation, evaluate the
    // remaining candidates again against the reduced union of free intervals.
    while (windows.length && blocks.length < 3) {
      const feasible = [];
      for (const item of work) {
        if (reservedTitles.has(titleKey(item.title)) || [item.id, item.taskId, item.commitmentId].some(key => key && reserved.has(key))) continue;
        const starts = fit(item, windows);
        if (starts.length) feasible.push({ ...item, ...starts[0], latestStart: starts.at(-1).latestStart });
      }
      if (!feasible.length) break;
      const { start, end, latestStart, ...best } = feasible.sort(compare)[0];
      rankedCandidates.push(best);
      reservedTitles.add(titleKey(best.title));
      for (const key of [best.id, best.taskId, best.commitmentId]) if (key) reserved.add(key);
      const category = best.leverageCategory === "deepWork" ? "Deep Work" : "Admin";
      const prefix = options.categories?.find(c => c.name === category)?.calendarTitlePrefix ?? "";
      blocks.push({
        id: "proposed:" + best.id, sourceCandidateId: best.id,
        title: prefix + best.title, category, minutes: best.estimateMinutes,
        start: new Date(start).toISOString(), end: new Date(end).toISOString(),
        reason: best.reason, objectiveServed: best.objectiveServed,
        tradeoff: best.tradeoff, exactNextStep: best.exactNextStep, approvalRequired: true,
        goalId: best.goalId, goalRevision: best.goalRevision,
        taskId: best.taskId, taskRevision: best.taskRevision,
        commitmentId: best.commitmentId, commitmentRevision: best.commitmentRevision,
      });
      windows = freeWindows(windows, [{ start: start - available.buffer, end: end + available.buffer }]);
    }
    return {
      state: blocks.length ? "current" : "no-fit", blocks, rankedCandidates,
      reason: blocks.length ? "Fits the checked calendar and your work rules."
        : work.length ? available.reason : "Choose a goal with a matching task or confirm a current commitment.",
    };
  } catch (error) {
    return { state: "unknown", blocks: [], rankedCandidates: [],
      reason: error instanceof RangeError && !error.message.includes("Invalid time zone") ? error.message : "Check time zone and planning inputs." };
  }
}

export function buildProposedCalendarBlocks(options) {
  return planDay(options).blocks;
}

export function reasonForCategory(category = "admin") {
  const reasons = {
    unblock: "This may unblock another person or decision.",
    launchRevenue: "This appears connected to launch, customer, or revenue momentum.",
    leadership: "This is a leadership rep: decide, communicate, or own the next move.",
    deadline: "This has time pressure or a hard commitment attached.",
    healthFamilyRecovery: "This protects health, family, recovery, or sustainable performance.",
    deepWork: "This is focused build, writing, strategy, or production work.",
    admin: "This is useful maintenance, but likely lower leverage than the other options.",
  };
  return reasons[category] || reasons.admin;
}

export function nextOccurrence(reminder, from = new Date(), timezone = "America/Denver") {
  if (!reminder || reminder.enabled === false) return null;
  if (reminder.type === "sporadic") {
    const sporadic = reminder.sporadic || {};
    const windowStart = sporadic.windowStart || "10:00";
    const windowEnd = sporadic.windowEnd || "16:00";
    const count = Math.max(1, Math.min(8, Number(sporadic.count || 2)));
    const minGapMinutes = Math.max(15, Math.min(480, Number(sporadic.minGapMinutes || 120)));
    const cursor = new Date(from);
    const currentDateKey = localDateKey(from, timezone);
    const currentTime = from.toLocaleTimeString("en-US", { timeZone: timezone, hour12: false, hour: "2-digit", minute: "2-digit" });
    for (let day = 0; day < 370; day += 1) {
      const candidate = new Date(cursor.getTime() + day * 86400000);
      const dateKey = localDateKey(candidate, timezone);
      const startDate = reminder.startDate || currentDateKey;
      if (dateKey < startDate) continue;
      if (reminder.endDate && dateKey > reminder.endDate) return null;
      const times = sporadicTimes({ id: reminder.id || "sporadic", dateKey, windowStart, windowEnd, count, minGapMinutes });
      const localTime = times.find((time) => dateKey !== currentDateKey || time > currentTime);
      if (localTime) return { dateKey, localTime, dedupeKey: `${reminder.id || "reminder"}:${dateKey}:${localTime}` };
    }
    return null;
  }
  const type = reminder.scheduleType || "once";
  const startDate = reminder.startDate || localDateKey(from, timezone);
  const localTime = reminder.localTime || "09:00";
  const selectedWeekdays = Array.isArray(reminder.weekdays) ? reminder.weekdays.map(Number) : [];
  const cursor = new Date(from);
  for (let day = 0; day < 370; day += 1) {
    const candidate = new Date(cursor.getTime() + day * 86400000);
    const dateKey = localDateKey(candidate, timezone);
    if (dateKey < startDate) continue;
    if (reminder.endDate && dateKey > reminder.endDate) return null;
    const jsDay = new Date(`${dateKey}T12:00:00Z`).getUTCDay();
    const allowed = type === "once"
      ? dateKey === startDate
      : type === "daily"
        ? true
      : type === "weekday"
        ? jsDay >= 1 && jsDay <= 5
      : type === "selected-days"
        ? selectedWeekdays.includes(jsDay)
      : type === "weekly"
        ? jsDay === Number(reminder.weekday ?? new Date(`${startDate}T12:00:00Z`).getUTCDay())
      : type === "monthly"
        ? Number(dateKey.slice(8, 10)) === Number(reminder.monthDay || startDate.slice(8, 10))
      : type === "quarterly"
        ? Number(dateKey.slice(8, 10)) === Number(reminder.monthDay || startDate.slice(8, 10)) && [0, 3, 6, 9].includes((Number(dateKey.slice(5, 7)) - Number(startDate.slice(5, 7)) + 12) % 12)
      : true;
    if (!allowed) continue;
    const occurrence = { dateKey, localTime, dedupeKey: `${reminder.id || "reminder"}:${dateKey}:${localTime}` };
    if (dateKey === localDateKey(from, timezone) && minutesFromHHMM(localTime) <= minutesFromHHMM(from.toLocaleTimeString("en-US", { timeZone: timezone, hour12: false, hour: "2-digit", minute: "2-digit" }))) continue;
    return occurrence;
  }
  return null;
}

export function sporadicTimes({ id = "sporadic", dateKey, windowStart = "10:00", windowEnd = "16:00", count = 2, minGapMinutes = 120 } = {}) {
  const start = minutesFromHHMM(windowStart);
  const end = Math.max(start + 1, minutesFromHHMM(windowEnd));
  const slots = [];
  let guard = 0;
  while (slots.length < count && guard < 200) {
    const value = start + Math.floor(deterministicNumber(`${id}:${dateKey}:${guard}`) * (end - start));
    if (!slots.some((slot) => Math.abs(slot - value) < minGapMinutes)) slots.push(value);
    guard += 1;
  }
  return slots.sort((a, b) => a - b).map(hhmmFromMinutes);
}
