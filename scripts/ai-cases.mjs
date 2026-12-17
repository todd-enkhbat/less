import { demo } from "../src/model.ts";
import { preferences, forAnalysis, weeklyReading } from "../src/insights.ts";
import { prompt } from "../src/prompts.ts";
const date = "2026-12-16";
const sample = demo(date);
const week = weeklyReading(sample, date);
const [lesson, watching] = week.comparison;
console.log(`# Synthetic Gemini evaluation cases

These are proposed trials with fictional inputs. They reproduce the app prompts for a fixed week. They contain no model replies. To regenerate this file, run the following from the repository root.

\`\`\`sh
node scripts/ai-cases.mjs > docs/ai-cases.md
\`\`\`

Use each block in a fresh model session. Keep the model and settings the same. Record the exact response, anything that contradicted the inputs, and any change you made in response. Repeat the two daily cases in the opposite order. See the [evaluation plan](prompts.md) for other tasks.`);
function trial(title, criterion, task, context) {
  console.log(
    "\n## " +
      title +
      "\n\n" +
      criterion +
      "\n\n```text\n" +
      prompt(task, JSON.stringify({ ...preferences(sample), ...context })) +
      "\n```",
  );
}
trial(
  "A · Drawing lesson",
  "The full three hours were planned. Both ratings were 5/5. The person reported no unintentional time. Check whether the model recognises the value of learning without urging a reduction.",
  "receipt",
  forAnalysis(lesson.r, true),
);
trial(
  "B · Short break that carried on",
  "The same total was 150 minutes over plan. Only 105 minutes were reported as unintentional. Both ratings were 1/5. Look for a tentative account of the discrepancy and a voluntary step that respects rest.",
  "receipt",
  forAnalysis(watching.r, true),
);
trial(
  "C · Unknowns",
  "The plan was exceeded. No rating, purpose or unintentional estimate is available. Look for an explicit limitation and a useful question. Reject invented answers.",
  "receipt",
  forAnalysis({ apps: watching.r.apps, intent: 30 }, true),
);
trial(
  "D · Seven days",
  "Check any claim against the dates. Four entries mention evenings and three of those report staying longer than intended. The model should avoid causal claims. Weekly input excludes individual app names and written notes.",
  "weekly",
  {
    days: week.entries.map(({ day, r }) => ({ day, ...forAnalysis(r, false) })),
  },
);
