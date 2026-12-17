import { test } from "node:test";
import assert from "node:assert/strict";
import { demo, blank, dayKey, total } from "../src/model.ts";
import {
  summaryFields,
  dailyReading,
  series,
  summaryDelta,
  weeklyReading,
  forAnalysis,
  preferences,
} from "../src/insights.ts";
import { prompt } from "../src/prompts.ts";
const base = { apps: [{ name: "Private app", minutes: 90 }], intent: 30 };
test("an overrun is a calculation, unintentional time requires an answer", () => {
  const fields = Object.fromEntries(summaryFields(base));
  assert.equal(fields.Difference, "1h over plan");
  assert.equal(fields["Felt unintentional"], "Not recorded");
  assert.equal(
    Object.fromEntries(summaryFields({ ...base, unintentional: 0 }))[
      "Felt unintentional"
    ],
    "0m",
  );
  assert.match(
    dailyReading({ ...base, intent: 120, unintentional: 30 }).interpretation,
    /within your plan/,
  );
  assert.match(
    dailyReading({ ...base, satisfaction: 5 }).interpretation,
    /felt good/,
  );
});
test("same duration can support different assessments and choices", () => {
  const d = demo();
  const [lesson, breakTime] = weeklyReading(d, dayKey()).comparison.map(
    (e) => e.r,
  );
  assert.equal(total(lesson.apps), 180);
  assert.equal(total(breakTime.apps), 180);
  assert.equal(lesson.unintentional, 0);
  assert.equal(breakTime.unintentional, 105);
  assert.equal(breakTime.intent, 30);
  assert.match(dailyReading(lesson).interpretation, /learning/);
  assert.match(dailyReading(breakTime).recommendation, /rest/);
  assert.match(weeklyReading(d, dayKey()).facts.join(" "), /3 of the 4 days/);
});
test("each metric uses its own denominator and a separate previous week", () => {
  const reports = {
    "2026-01-07": base,
    "2026-01-06": { ...base, unintentional: 0, control: 1 },
    "2026-01-01": { ...base, unintentional: 20, control: 4 },
    "2025-12-31": { ...base, unintentional: 20, control: 2 },
  };
  const un = series(reports, "2026-01-07", "unintentional");
  assert.equal(un.count, 2);
  assert.equal(un.average, 10);
  assert.equal(series(reports, "2026-01-07", "control").average, 2.5);
  assert.equal(
    series(reports, "2026-01-07", "satisfaction").average,
    undefined,
  );
  assert.equal(series(reports, "2026-01-07", "actual").count, 3);
  assert.match(
    summaryDelta(reports, "2026-01-07", "unintentional"),
    /10m lower.*1\/7 days/,
  );
  assert.match(
    summaryDelta(reports, "2026-01-07", "control"),
    /0.5 points higher/,
  );
  assert.match(
    summaryDelta(reports, "2026-01-07", "satisfaction"),
    /No comparison/,
  );
});
test("missing reflections and equal ratings cannot create a contrast", () => {
  const data = blank();
  assert.equal(weeklyReading(data, dayKey()).notes, 0);
  const day = { ...base, satisfaction: 3 };
  data.reports = { "2026-12-31": day, "2027-01-01": day, "2027-01-02": base };
  assert.equal(weeklyReading(data, "2027-01-02").comparison, undefined);
  assert.equal(weeklyReading(data, "2027-01-02").facts.length, 0);
});
test("weekly AI inputs omit personal notes, name, app titles and prior model output", () => {
  const r = {
    ...base,
    unintentional: 5,
    answer: "Private answer",
    value: "Private takeaway",
    analysis: { interpretation: "Private output" },
  };
  const context = {
    ...preferences({
      ...blank(),
      name: "Private name",
      action: "Private plan",
    }),
    days: [forAnalysis(r, false)],
  };
  assert.doesNotMatch(JSON.stringify(context), /Private/);
  assert.equal(context.days[0].differenceMinutes, 60);
  assert.equal(context.days[0].selfReportedUnintentionalMinutes, 5);
  assert.equal(forAnalysis(r, true).answer, r.answer);
  for (const task of ["receipt", "weekly"])
    assert.match(
      prompt(task, JSON.stringify(context)),
      /Never infer unintentional minutes/,
    );
});
