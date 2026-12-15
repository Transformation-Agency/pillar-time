// All range arithmetic uses half-open intervals of instants in milliseconds.
// Local dates are labels, never "24 hours from the start of the previous day".
const minute = 60_000;
const datePattern = /^\d{4}-\d\d-\d\d$/;
const clockPattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function requireInput(valid, message) {
  if (!valid) throw new RangeError(message);
}

function dayNumber(date) {
  const value = Date.parse(date + "T00:00:00Z");
  requireInput(datePattern.test(date) && Number.isFinite(value) && new Date(value).toISOString().slice(0, 10) === date, "Check the local date.");
  return value;
}

function shiftDate(date, offset) {
  return new Date(dayNumber(date) + offset * 86400000).toISOString().slice(0, 10);
}

export function instant(value) {
  requireInput(typeof value === "string" && /^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/.test(value)
    && !value.endsWith("-00:00") && !/[+-]14:(?!00)/.test(value), "A timestamp is missing or has no clear offset.");
  dayNumber(value.slice(0, 10));
  const ms = Date.parse(value);
  requireInput(Number.isFinite(ms), "Check the timestamp.");
  return ms;
}

function localClock(zone) {
  requireInput(typeof zone === "string" && /^(?:UTC|[A-Za-z_]+\/[A-Za-z_+\d/-]+)$/.test(zone), "Choose a time zone.");
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
    hourCycle: "h23", hour: "2-digit", minute: "2-digit",
  });
  function wallValue(ms) {
    const p = Object.fromEntries(formatter.formatToParts(ms).map(({ type, value }) => [type, value]));
    return Date.parse(p.year + "-" + p.month + "-" + p.day + "T" + p.hour + ":" + p.minute + ":00Z");
  }
  return (date, hhmm) => {
    dayNumber(date);
    requireInput(clockPattern.test(hhmm), "Check the hours.");
    const label = Date.parse(date + "T" + hhmm + ":00Z");
    // Try both sides of a possible offset change. Zero matches is a gap,
    // two matches is a fold. Never silently shift a boundary to either.
    const samples = [label - 36 * 3600000, label, label + 36 * 3600000];
    const offsets = new Set(samples.map(ms => wallValue(ms) - ms));
    const matches = [...offsets].map(offset => label - offset).filter(ms => wallValue(ms) === label);
    requireInput(matches.length === 1, "Local time is missing or ambiguous at a clock change.");
    return matches[0];
  };
}

function checkRule(rule) {
  requireInput(rule && typeof rule.start === "string" && typeof rule.end === "string"
    && clockPattern.test(rule.start) && clockPattern.test(rule.end) && rule.start !== rule.end, "Check the time range.");
  if (rule.weekdays !== undefined) {
    requireInput(Array.isArray(rule.weekdays) && rule.weekdays.every(day => Number.isInteger(day) && day >= 0 && day <= 6),
      "Check the selected weekdays.");
  }
}

function applies(rule, date) {
  const days = rule.weekdays ?? [0, 1, 2, 3, 4, 5, 6];
  return days.includes(new Date(dayNumber(date)).getUTCDay());
}

function clockRange(clock, date, rule) {
  const last = rule.end > rule.start ? date : shiftDate(date, 1);
  return { start: clock(date, rule.start), end: clock(last, rule.end) };
}

function rules({ dateKey, timezone, preferences = {} }) {
  const clock = localClock(timezone);
  const work = preferences.workHours ?? { start: "09:00", end: "17:00", weekdays: [1, 2, 3, 4, 5] };
  checkRule(work);
  requireInput(preferences.protectedHours === undefined || (Array.isArray(preferences.protectedHours) && preferences.protectedHours.length <= 100), "Check protected time.");
  for (const rule of preferences.protectedHours ?? []) checkRule(rule);
  const { start, end } = clockRange(clock, dateKey, work);
  requireInput(end > start, "Check the workday.");
  const buffer = preferences.meetingBufferMinutes ?? 10;
  const travel = preferences.travelMinutes ?? work.travelMinutes ?? 0;
  const prep = preferences.prepMinutes ?? work.prepMinutes ?? 0;
  requireInput([buffer, travel, prep].every(n => Number.isInteger(n) && n >= 0 && n <= 1440), "Check prep, travel and buffer minutes.");
  return {
    clock, work, start, end, buffer: buffer * minute,
    before: (buffer + travel + prep) * minute,
    after: (buffer + travel) * minute,
  };
}

export function planningWindow(options) {
  const { start, end, before, after } = rules(options);
  const margin = Math.max(before, after);
  return { timeMin: new Date(start - margin).toISOString(), timeMax: new Date(end + margin).toISOString() };
}

export function deadline(value, zone) {
  if (value === "" || value == null) return Infinity;
  return datePattern.test(value) ? localClock(zone)(shiftDate(value, 1), "00:00") : instant(value);
}

function busyRange(item, zone) {
  requireInput(!item.event?.endTimeUnspecified && !item.endTimeUnspecified, "A meeting has no known end.");
  const allDay = datePattern.test(item.start);
  requireInput(allDay === datePattern.test(item.end), "A meeting has mixed boundaries.");
  const clock = allDay && localClock(item.timeZone ?? item.event?.timeZone ?? zone);
  const start = allDay ? clock(item.start, "00:00") : instant(item.start);
  const end = allDay ? clock(item.end, "00:00") : instant(item.end);
  requireInput(end > start, "Calendar intervals must have positive duration.");
  return { start, end };
}

export function freeWindows(windows, reservations) {
  const busy = [...reservations].sort((a, b) => a.start - b.start);
  const free = [];
  for (const { start, end } of windows) {
    let cursor = start;
    for (const occupied of busy) {
      if (occupied.start >= end) break;
      if (occupied.start > cursor) free.push({ start: cursor, end: occupied.start });
      cursor = Math.max(cursor, occupied.end);
      if (cursor >= end) break;
    }
    if (cursor < end) free.push({ start: cursor, end });
  }
  return free;
}

export function availability(options) {
  const { dateKey, timezone, preferences = {}, coverage, calendarClassifications, nowDate } = options;
  const { clock, work, start, end, before, after, buffer } = rules(options);
  const now = nowDate.getTime();
  requireInput(Number.isFinite(now), "Check the current time.");
  const margin = Math.max(before, after);
  requireInput(["current", "empty"].includes(coverage?.state) && !coverage.hasMore && !coverage.missingFields?.length
    && Array.isArray(calendarClassifications) && (coverage.state !== "empty" || calendarClassifications.length === 0)
    && instant(coverage.timeMin) <= start - margin && instant(coverage.timeMax) >= end + margin
    && instant(coverage.observedAt) <= now && instant(coverage.expiresAt) > now
    && instant(coverage.expiresAt) - instant(coverage.observedAt) <= 10 * minute, "Refresh complete calendar coverage, including margins.");
  if (!applies(work, dateKey)) return { windows: [], buffer, reason: "Outside selected workdays." };

  // Decline to offer wall-clock labels inside a repeated hour. All-day
  // boundaries and daytime shifts on either side of a change remain usable.
  const wallMinutes = hhmm => +hhmm.slice(0, 2) * 60 + +hhmm.slice(3);
  const nominal = (wallMinutes(work.end) - wallMinutes(work.start) + 1440) % 1440;
  requireInput(end - start <= nominal * minute, "Work crosses a repeated hour. Choose unambiguous hours.");

  const reserved = [];
  for (const rule of preferences.protectedHours ?? []) {
    // A carry-in from yesterday and the following morning of an overnight shift.
    for (const offset of [0, ...(rule.end < rule.start ? [-1] : []), ...(work.end < work.start ? [1] : [])]) {
      const day = shiftDate(dateKey, offset);
      if (applies(rule, day)) reserved.push(clockRange(clock, day, rule));
    }
  }
  for (const item of calendarClassifications) {
    requireInput(typeof item.blocksTime === "boolean" && item.calendarRole !== "unknown", "Calendar availability is missing.");
    if (!item.blocksTime) continue;
    const busy = busyRange(item, timezone);
    reserved.push({ start: busy.start - before, end: busy.end + after });
  }
  for (const block of options.chosenBlocks ?? []) {
    const busy = busyRange(block, timezone);
    reserved.push({ start: busy.start - buffer, end: busy.end + buffer });
  }
  const windows = freeWindows([{ start: Math.max(now, start), end }], reserved);
  return { windows, buffer, reason: "No uninterrupted time fits within your working hours." };
}
