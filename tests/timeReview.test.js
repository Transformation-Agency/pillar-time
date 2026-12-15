import test from "node:test";
import assert from "node:assert/strict";
import { reviewSession, strictJson } from "../server/timeReview.js";
import { readPlanningCalendar } from "../server/timeCoverage.js";

const session = (change = () => {}, config = {}) => {
  const log = [],
    calls = [];
  let revision = "goal/1";
  const env = { PILLAR_TIME_REVIEW_POLICY: "jev", PILLAR_TIME_JEV_GATEWAY_API_KEY: "fixture" };
  const send = async (url, options) => {
    const { model, questions, state } = JSON.parse(options.body);
    assert.equal(options.redirect, "error");
    calls.push(model);
    const payload = { model, id: "independent", answers: {} };
    if (model === "typesafe-ai/jev") {
      assert.equal(url, "https://ai-gateway.vercel.sh/typesafe/v1/systemone");
      payload.provider_metadata = { gateway: { generationId: "g", routing: { finalProvider: "typesafe-ai" } } };
    }
    for (const name of Object.keys(questions)) {
      payload.answers[name] = {
        type: "choice",
        choice: "supported",
        ...(payload.provider_metadata
          ? {
              confidence: 1,
              probabilities: { supported: 1, unsupported: 0, contradiction: 0, uncertain: 0 },
            }
          : {}),
      };
    }
    const first = Object.keys(questions)[0];
    const replacement = change(payload, payload.answers[first], JSON.parse(state), () => (revision = "goal/2"));
    return replacement ?? Response.json(payload);
  };
  const review = reviewSession({
    allow: true,
    limit: 3,
    env,
    current: () => revision,
    account: (r) => log.push(r),
    send,
    ...config,
  });
  const issue = {
    stage: "brief",
    evidence: { title: "Evidence only" },
    system: "extract",
    prompt: "select",
    writer: { provider: "example", model: "writer" },
    normalize: (raw) => raw,
    generate: async () => {
      calls.push("writer");
      return { text: '{"quote":"Evidence only"}', model: "writer-1", invocation: "w" };
    },
  };
  return { review, calls, log, issue, env };
};

test("post-generation hosted choice binds candidate, model, current context and receipts", async () => {
  const { review, issue, log, calls } = session((_, __, state) =>
    assert.equal(state.candidate.quote, state.evidence.title),
  );
  const result = await review.run(issue);
  review.verify("brief", result);
  assert.deepEqual(calls, ["writer", "typesafe-ai/jev"]);
  assert.equal(log.filter((e) => e.status === "reserved").length, 2);
  assert.ok(!JSON.stringify(log).includes("Evidence only"));
  result.quote = "changed";
  assert.throws(() => review.verify("brief", result));
});

test("no consent, no configured policy, no key or no separate required reviewer prevents generation", async () => {
  for (const options of [
    { allow: false },
    { env: {} },
    { limit: 0 },
    { env: { PILLAR_TIME_REVIEW_POLICY: "jev" } },
    {
      env: {
        PILLAR_TIME_REVIEW_POLICY: "jev+clef",
        PILLAR_TIME_JEV_GATEWAY_API_KEY: "fixture",
        PILLAR_TIME_CLEF_URL: "https://ai-gateway.vercel.sh/test",
        PILLAR_TIME_CLEF_MODEL: "clef-flash",
      },
    },
  ]) {
    const { review, issue, calls } = session(undefined, options);
    await assert.rejects(review.run(issue));
    assert.deepEqual(calls, []);
  }
});

test("independent CLEF can hold a positive Jev result", async () => {
  for (const choice of ["supported", "contradiction"]) {
    const { review, issue, calls, env } = session((p, a) => {
      if (p.model === "clef-flash") a.choice = choice;
    });
    Object.assign(env, {
      PILLAR_TIME_REVIEW_POLICY: "jev+clef",
      PILLAR_TIME_CLEF_URL: "https://review.example/systemone",
      PILLAR_TIME_CLEF_MODEL: "clef-flash",
    });
    if (choice === "supported") await review.run(issue);
    else await assert.rejects(review.run(issue));
    assert.deepEqual(calls, ["writer", "typesafe-ai/jev", "clef-flash"]);
  }
});

test("unavailable, conflicting, missing, malformed, ambiguous, stale and replayed judgments hold", async () => {
  let replay;
  const original = session((data) => {
    replay = data;
  });
  await original.review.run(original.issue);
  for (const mutate of [
    () => Response.json(replay),
    () => new Response("{}", { status: 503 }),
    () => new Response("{"),
    (p) => {
      delete p.provider_metadata;
    },
    (p) => {
      p.model = "other";
    },
    (p) => {
      p.error = true;
    },
    (p) => {
      delete p.answers[Object.keys(p.answers)[0]];
    },
    (p) => {
      p.answers.extra = {};
    },
    (_, a) => {
      a.choice = "unsupported";
    },
    (_, a) => {
      a.choice = "contradiction";
    },
    (_, a) => {
      a.choice = "uncertain";
    },
    (_, a) => {
      a.probabilities.supported = 0;
    },
    (_, a) => {
      a.confidence = 0.01;
    },
    (_, a) => {
      a.probabilities.supported = 0.5;
      a.probabilities.unsupported = 0.5;
      a.confidence = 0.5;
    },
    (_, a) => {
      delete a.probabilities;
    },
    (_, __, ___, edit) => edit(),
  ]) {
    const { review, issue, log } = session(mutate);
    await assert.rejects(review.run(issue), /Held/);
    assert.equal(log.at(-1).status, "held");
    assert.equal(review.receipts.length, 0);
  }
  assert.throws(() => strictJson('{"choice":1,"choi\\u0063e":2}'));
});

test("bounded selected-calendar coverage checks margins and permission through final page", async () => {
  let pages = 0,
    live = true;
  const input = {
    options: { timezone: "UTC", dateKey: "2026-12-15", preferences: { prepMinutes: 15 } },
    selected: ["primary"],
    token: "mock",
    current: () => live,
    send: async (url, options) => {
      pages++;
      assert.equal(options.method, "GET");
      assert.equal(new URL(url).searchParams.get("timeMin"), "2026-12-15T08:35:00.000Z");
      return Response.json({ items: [], timeZone: "UTC", nextPageToken: "more" });
    },
  };
  await assert.rejects(readPlanningCalendar(input));
  assert.equal(pages, 3);
  input.send = async () => Response.json({ items: [], timeZone: "UTC" });
  assert.equal((await readPlanningCalendar(input)).coverage.state, "empty");
  input.send = async () => {
    live = false;
    return Response.json({ items: [], timeZone: "UTC" });
  };
  await assert.rejects(readPlanningCalendar(input));
});

test("conflicting metadata, duplicate invocations and ambiguous Calendar edges fail shut", async () => {
  for (const change of [
    (p) => {
      p.object = false;
    },
    (p) => {
      p.provider_metadata.gateway.routing.resolvedProvider = "other";
    },
    (p) => {
      p.provider_metadata.gateway.generationId = "w";
    },
  ]) {
    const { review, issue } = session(change);
    await assert.rejects(review.run(issue));
  }
  const start = { date: "2026-12-15", dateTime: "2026-12-15T14:30:00Z" };
  for (const page of [
    { timeZone: "nonsense", items: [] },
    { timeZone: "UTC", items: [{ id: "e", etag: "1", status: "confirmed", start, end: { date: "2026-12-16" } }] },
  ]) {
    await assert.rejects(
      readPlanningCalendar({
        options: { timezone: "UTC", dateKey: "2026-12-15" },
        selected: ["primary"],
        token: "mock",
        current: () => true,
        send: async () => Response.json(page),
      }),
    );
  }
});
