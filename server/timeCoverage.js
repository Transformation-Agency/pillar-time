import { planningWindow } from "./timeIntervals.js";
import { digest, requireReview as check } from "./timeReview.js";

// Separate from the cached display agenda. A truncated list is never free time.
export async function readPlanningCalendar({ options, selected, token, current, send = fetch }) {
  const range = planningWindow(options);
  const observedAt = new Date().toISOString();
  check(token && Array.isArray(selected) && selected.length && selected.length <= 12);
  const rows = new Map();
  const signal = AbortSignal.timeout(20000);
  for (const calendarId of new Set(selected)) {
    check(typeof calendarId === "string" && calendarId.trim());
    const url = new URL(
      "https://www.googleapis.com/calendar/v3/calendars/" + encodeURIComponent(calendarId) + "/events",
    );
    url.search = new URLSearchParams({
      ...range,
      singleEvents: "true",
      orderBy: "startTime",
      maxResults: "250",
      fields:
        "timeZone,nextPageToken,items(id,etag,status,start,end,transparency,endTimeUnspecified,attendees(self,responseStatus))",
    });
    let zone;
    for (let page = 0; page < 3; page++) {
      check(current());
      const response = await send(url.href, {
        method: "GET",
        redirect: "error",
        cache: "no-store",
        signal,
        headers: { Authorization: "Bearer " + token },
      });
      check(response.ok);
      const data = await response.json();
      check(current() && !data.error && Array.isArray(data.items) && data.items.length <= 250 && data.timeZone);
      check(typeof data.timeZone === "string" && (!zone || zone === data.timeZone));
      zone = data.timeZone;
      new Intl.DateTimeFormat("en", { timeZone: zone });
      for (const e of data.items) {
        if (e.status !== "cancelled") {
          for (const edge of [e.start, e.end])
            check(edge && Object.hasOwn(edge, "date") !== Object.hasOwn(edge, "dateTime"));
          check(Object.hasOwn(e.start, "date") === Object.hasOwn(e.end, "date"));
        }
        check(e.id && e.etag && ["confirmed", "tentative", "cancelled"].includes(e.status));
        const key = JSON.stringify([calendarId, e.id]);
        const row = {
          calendarId,
          id: e.id,
          etag: e.etag,
          status: e.status,
          timeZone: data.timeZone,
          selfResponseStatus: e.attendees?.find((a) => a.self)?.responseStatus,
          transparency: e.transparency,
          endTimeUnspecified: e.endTimeUnspecified,
          start: e.start?.dateTime ?? e.start?.date,
          end: e.end?.dateTime ?? e.end?.date,
        };
        check(!rows.has(key) || digest(rows.get(key)) === digest(row));
        rows.set(key, row);
      }
      if (data.nextPageToken === undefined) break;
      check(page < 2 && typeof data.nextPageToken === "string" && data.nextPageToken.trim());
      url.searchParams.set("pageToken", data.nextPageToken);
    }
  }
  signal.throwIfAborted();
  const events = [...rows.values()];
  return {
    events,
    selected,
    coverage: {
      ...range,
      observedAt,
      expiresAt: new Date(Date.parse(observedAt) + 600000).toISOString(),
      state: events.length ? "current" : "empty",
      snapshot: digest(events),
    },
  };
}
