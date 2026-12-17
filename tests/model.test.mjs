import test from "node:test";
import assert from "node:assert/strict";
import {
  parseReport,
  rank,
  total,
  move,
  week,
  similar,
  categorise,
  reflect,
} from "../src/model.ts";
import { prompt } from "../src/prompts.ts";
test("OCR ignores category totals, dates and status bar", () => {
  assert.deepEqual(
    parseReport(
      "22:32\nSocial 3h 15m\nInstagram 1h 4m\nYouTube 23 min\nTikTok\n45m\nPinterest 2 hrs",
    ),
    [
      { name: "Pinterest", minutes: 120 },
      { name: "Instagram", minutes: 64 },
      { name: "TikTok", minutes: 45 },
      { name: "YouTube", minutes: 23 },
    ],
  );
  assert.deepEqual(parseReport("screen time 45m\n"), []);
});
test("week aggregates only recorded days and preserves a zero day", () => {
  const w = week(
    {
      "2026-01-01": { apps: [{ name: "TikTok", minutes: 0 }], intent: 120 },
      "2025-12-31": { apps: [{ name: "tiktok", minutes: 71 }], intent: 80 },
    },
    "2026-01-01",
  );
  assert.equal(w.days[0], "2025-12-26");
  assert.equal(w.apps.length, 1);
  assert.equal(total(w.apps), 71);
  assert.equal(w.intent, 200);
  assert.equal(w.count, 2);
  assert.equal(move("2024-03-01", -1), "2024-02-29");
});
test("recognises collections and potential duplicates", () => {
  assert.equal(categorise("Sketch a flower"), "Creative");
  assert.equal(categorise("15 minute workout"), "Fitness");
  const pasta = { title: "Lemon pasta", notes: "", url: "https://example.org" };
  assert.equal(similar({ title: "Lemon ricotta pasta" }, [pasta]).length, 1);
  assert.equal(
    similar({ title: "Late lunch", url: pasta.url }, [pasta]).length,
    1,
  );
  assert.equal(similar({ title: "Drawing flowers" }, [pasta]).length, 0);
});
test("satisfaction changes the reflection even when duration stays fixed", () => {
  const r = { apps: rank([{ name: "Photos", minutes: 109 }]), intent: 50 };
  assert.match(reflect({ ...r, satisfaction: 5 }), /felt good/);
  assert.match(reflect({ ...r, satisfaction: 1 }), /wanted more/);
  assert.match(prompt("mirror", "{}"), /not inherently bad/);
});
