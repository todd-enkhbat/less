import { test } from "node:test";
import assert from "node:assert/strict";
import { breakdown, project, left } from "../src/timeMath.ts";
test("running totals merge app names, omit zero lengths and account for the full day", () => {
  const { parts, amount, difference } = breakdown(
    [
      { name: "A", minutes: 15 },
      { name: "a", minutes: 10 },
      { name: "B", minutes: 5 },
      { name: "C", minutes: 0 },
    ],
    40,
  );
  assert.equal(amount, 30);
  assert.equal(difference, -10);
  assert.deepEqual(
    parts.map((p) => [p.start, p.end]),
    [
      [0, 25],
      [25, 30],
    ],
  );
  assert.equal(
    parts.reduce((s, p) => s + p.share, 0),
    1,
  );
  assert.deepEqual(breakdown([], 0).parts, []);
});
test("scenario respects recorded minutes and uses exactly four weeks", () => {
  assert.deepEqual(project(196, 30, 5), {
    daily: 30,
    remaining: 166,
    week: 150,
    month: 600,
  });
  assert.deepEqual(project(6, 30, 9), {
    daily: 6,
    remaining: 0,
    week: 42,
    month: 168,
  });
  assert.equal(project(100, -5, 3).remaining, 100);
});
test("timer subtracts wall time only while running and clamps at zero", () => {
  assert.equal(left({ remaining: 60000, started: 5000 }, 35000), 30000);
  assert.equal(left({ remaining: 30000 }, 72000), 30000);
  assert.equal(left({ remaining: 30000, started: 72000 }, 105000), 0);
  assert.equal(left({ remaining: 10000, started: 45000 }, 1000), 10000);
});
