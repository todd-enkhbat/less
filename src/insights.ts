import {
  duration,
  label,
  move,
  total,
  week,
  type Data,
  type Report,
} from "./model.ts";

export const priorities = [
  "Learning",
  "Work",
  "Relationships",
  "Creativity",
  "Rest",
  "Movement",
  "Personal growth",
];
export const reasons = [
  "Connect",
  "Learn",
  "Entertainment",
  "Find inspiration",
  "Work",
  "Catch up",
  "Pass time",
  "Other",
];
export const periods = [
  "Morning",
  "Afternoon",
  "Evening",
  "Late night",
  "Across the day",
];
export const experiences = ["Purposeful", "Mixed", "Habitual"];
export const outcomes = ["Yes", "Partly", "No"];
export type Interpretation = {
  observation: string;
  interpretation: string;
  limitation: string;
  recommendation: string;
};
export type Context = {
  purpose?: string;
  period?: string;
  checks?: number;
  experience?: string;
  achieved?: string;
  continued?: string;
  unintentional?: number;
  control?: number;
  displaced?: string;
  aligned?: string;
  analysis?: Interpretation & { edited?: boolean };
};
export const deltaText = (amount: number, intent: number) =>
  amount === intent
    ? "As intended"
    : duration(Math.abs(amount - intent)) +
      (amount > intent ? " over plan" : " under plan");
export const score = (n?: number) => (n === undefined ? "Not rated" : n + "/5");
const displayMinutes = (n?: number) =>
  n === undefined ? "Not recorded" : duration(n);
export function contextFields(r: Report) {
  return [
    ["Purpose", r.purpose],
    ["Time of day", r.period],
    ["Times checked", r.checks?.toString()],
    ["Experience", r.experience],
    ["Purpose achieved", r.achieved],
    ["Kept going longer", r.continued],
    ["Priority supported", r.aligned],
    ["Activity displaced", r.displaced],
  ].filter((pair): pair is [string, string] => !!pair[1]);
}
export function summaryFields(r: Report): [string, string][] {
  const minutes = total(r.apps);
  return [
    ["Actual", duration(minutes)],
    ["Intended", duration(r.intent)],
    ["Difference", deltaText(minutes, r.intent)],
    ["Felt unintentional", displayMinutes(r.unintentional)],
    ["Satisfaction", score(r.satisfaction)],
    ["Sense of control", score(r.control)],
    ...contextFields(r),
  ];
}
export function suggest(r: Report, preferences: string[] = []) {
  if (r.displaced === "Other")
    return "I’ll set aside time for the activity I missed today.";
  if (r.displaced && r.displaced !== "Nothing")
    return (
      "I’ll make space for " +
      r.displaced.toLowerCase() +
      " before my next scroll."
    );
  if (r.achieved === "Yes" && (r.satisfaction || 0) >= 4)
    return (
      "I’ll keep time for " +
      (r.aligned && r.aligned !== "None"
        ? r.aligned.toLowerCase()
        : "what worked today") +
      " in my next session."
    );
  if (
    r.experience === "Habitual" ||
    r.continued === "Yes" ||
    (r.control ?? 5) < 3
  )
    return "I’ll name one thing I want to do before opening an app, then check in when it’s done.";
  if (preferences.length)
    return (
      "I’ll decide how I want my next visit to support " +
      preferences[0].toLowerCase() +
      "."
    );
  return "I’ll pause after my first activity and decide whether to stay.";
}
export function dailyReading(
  r: Report,
  preferences: string[] = [],
): Interpretation {
  const minutes = total(r.apps);
  const unplanned = r.unintentional;
  const reported =
    unplanned !== undefined
      ? " You marked " + duration(unplanned) + " as unintentional."
      : "";
  const control =
    r.control != null ? " You rated control " + score(r.control) + "." : "";
  const meaningful = r.satisfaction != null && r.satisfaction >= 4;
  const low = r.satisfaction != null && r.satisfaction <= 2;
  const displaced = r.displaced && r.displaced !== "Nothing";
  const reason = r.purpose
    ? " Your stated purpose was “" + r.purpose + "”."
    : "";
  let interpretation =
    "Your time total alone can’t say whether this was a good use of your attention.";
  if (!minutes)
    interpretation =
      "A day without social media leaves room to notice what else held your attention.";
  else if (
    meaningful &&
    (r.continued === "Yes" || displaced || (r.control && r.control <= 2))
  )
    interpretation =
      "You found this time satisfying, even though " +
      (displaced
        ? r.displaced === "Other"
          ? "something else had to wait"
          : "it took time from " + r.displaced!.toLowerCase()
        : r.continued === "Yes"
          ? "you carried on longer than you wanted"
          : "you felt little control") +
      ". Both can be true.";
  else if (meaningful && r.achieved === "Yes")
    interpretation =
      "You achieved your purpose" +
      (r.aligned && r.aligned !== "None"
        ? " and made time for " + r.aligned.toLowerCase()
        : "") +
      ". Your high satisfaction suggests this time served you.";
  else if (meaningful)
    interpretation =
      minutes > r.intent
        ? "You felt good about this time, even though it went beyond your plan. What made it worthwhile?"
        : "You felt good about this time. Which part would you choose again?";
  else if (low && (r.continued === "Yes" || (r.control && r.control <= 2)))
    interpretation =
      "You rated satisfaction low. " +
      (r.continued === "Yes"
        ? "The point when you wanted to stop may be worth noticing."
        : "Your low sense of control may be worth exploring.");
  else if (low)
    interpretation =
      "You rated satisfaction low. What would you change about this time?";
  else if (r.achieved === "Yes")
    interpretation =
      "You did what you came for. What would you choose to do again?";
  else if (r.experience === "Habitual")
    interpretation =
      "You described this as a habit. Was there a moment when you wanted to choose something else?";
  else if (unplanned != null && unplanned > 0 && minutes <= r.intent)
    interpretation =
      "Some of this time felt unintentional even though you stayed within your plan.";
  else if (r.satisfaction)
    interpretation =
      "Your satisfaction was in the middle. Which part would you keep?";
  return {
    observation:
      duration(minutes) +
      " used, " +
      duration(r.intent) +
      " intended." +
      reason +
      reported +
      control,
    interpretation,
    limitation:
      unplanned === undefined
        ? "Time over plan doesn’t tell us how much felt unintentional."
        : !r.satisfaction || !r.control
          ? "Without both ratings, we can’t compare satisfaction and control."
          : "This is a reflection on one day. It can’t establish a pattern.",
    recommendation: suggest(r, preferences),
  };
}
export type Metric = "actual" | "unintentional" | "satisfaction" | "control";
export const metrics: Record<Metric, string> = {
  actual: "Time",
  unintentional: "Unintentional",
  satisfaction: "Satisfaction",
  control: "Control",
};
export const measure = (r: Report | undefined, k: Metric) =>
  !r ? undefined : k === "actual" ? total(r.apps) : r[k];
export const isRating = (k: Metric) => k === "satisfaction" || k === "control";
export function series(reports: Data["reports"], date: string, k: Metric) {
  const days = week(reports, date).days.map((day) => ({
    day,
    value: measure(reports[day], k),
    intent: reports[day]?.intent,
  }));
  const entries = days.flatMap((d) => (d.value === undefined ? [] : [d.value]));
  const count = entries.length;
  const sum = entries.reduce((s, n) => s + n, 0);
  return { days, count, sum, average: count ? sum / count : undefined };
}
export function formatMetric(value: number | undefined, k: Metric) {
  if (value === undefined) return "No data";
  return isRating(k)
    ? Number(value.toFixed(1)) + "/5"
    : duration(Math.round(value));
}
export function summaryDelta(
  reports: Data["reports"],
  date: string,
  k: Metric,
) {
  const now = series(reports, date, k);
  const then = series(reports, move(date, -7), k);
  if (now.average === undefined || then.average === undefined)
    return "No comparison available yet";
  const change = Number(
    (now.average - then.average).toFixed(isRating(k) ? 1 : 0),
  );
  return (
    (change === 0
      ? "Same average"
      : (isRating(k)
          ? Math.abs(change) + (Math.abs(change) === 1 ? " point" : " points")
          : duration(Math.abs(change))) +
        (change > 0 ? " higher" : " lower") +
        " per day") +
    " vs previous week (" +
    then.count +
    "/7 days)"
  );
}
export function common(values: (string | undefined)[]) {
  const freq = new Map<string, number>();
  for (const value of values)
    if (value) freq.set(value, (freq.get(value) ?? 0) + 1);
  const pair = [...freq.entries()].sort((a, b) => b[1] - a[1])[0];
  return pair && pair[1] > 1 ? { name: pair[0], count: pair[1] } : undefined;
}
export const shortDay = (day: string) =>
  label(day, { weekday: "short", day: "numeric", month: "short" });
export function weeklyReading(data: Data, date: string) {
  const period = week(data.reports, date);
  const entries = period.days
    .filter((day) => data.reports[day])
    .map((day) => ({ day, r: data.reports[day] }));
  const pattern = common(entries.map((e) => e.r.purpose));
  const alignment = common(
    entries.map((e) => e.r.aligned).filter((x) => x !== "None"),
  );
  const habit = entries.filter((e) => e.r.experience === "Habitual");
  const longer = entries.filter((e) => e.r.continued === "Yes");
  const slot = common(entries.map((e) => e.r.period));
  const pair = entries.flatMap((a, i) =>
    entries
      .slice(i + 1)
      .filter(
        (b) =>
          total(b.r.apps) === total(a.r.apps) &&
          a.r.satisfaction &&
          b.r.satisfaction &&
          a.r.satisfaction !== b.r.satisfaction,
      )
      .map((b) => [a, b]),
  )[0];
  const notes = entries.filter(
    ({ r }) =>
      r.control ||
      r.satisfaction ||
      r.experience ||
      r.purpose ||
      r.aligned ||
      r.displaced ||
      r.continued ||
      r.achieved ||
      r.period ||
      r.unintentional != null ||
      r.checks != null,
  ).length;
  const repeated =
    slot &&
    entries.filter((e) => e.r.period === slot.name && e.r.continued === "Yes")
      .length;
  const displaced = common(
    entries
      .map((e) => e.r.displaced)
      .filter((s) => s !== "Nothing" && s !== "Other"),
  );
  const matched = entries.filter(
    (e) => e.r.aligned && data.priorities?.includes(e.r.aligned),
  );
  const covered = [...new Set(matched.map((e) => e.r.aligned!.toLowerCase()))];
  const facts = [
    slot && repeated && repeated >= 2
      ? "On " +
        repeated +
        " of the " +
        slot.count +
        " days you marked “" +
        slot.name +
        "”, you kept going longer than intended."
      : slot && "You selected “" + slot.name + "” on " + slot.count + " days.",
    (!repeated || repeated < 2) &&
      longer.length > 1 &&
      "You reported continuing longer than intended on " +
        longer.length +
        " days.",
    displaced &&
      "You said social media took time from " +
        displaced.name.toLowerCase() +
        " on " +
        displaced.count +
        " days.",
    habit.length > 1 && "You described " + habit.length + " days as habitual.",
    pattern &&
      "You chose “" +
        pattern.name +
        "” as your purpose on " +
        pattern.count +
        " days.",
    matched.length > 1
      ? "You made time for " +
        new Intl.ListFormat("en-GB").format(covered) +
        " across " +
        matched.length +
        " days."
      : alignment &&
        "You said " +
          alignment.count +
          " days supported " +
          alignment.name.toLowerCase() +
          ".",
  ].filter((s): s is string => !!s);
  const title = pair
    ? "Same time, different experiences"
    : notes < 2
      ? "A little more context"
      : "What repeated this week";
  const body = pair
    ? "Both days came to " +
      duration(total(pair[0].r.apps)) +
      ". What made one feel more satisfying?"
    : notes < 2
      ? "Reflect on two or more days to start comparing your experience."
      : facts[0] ||
        "Your entries don’t point to a recurring purpose or context yet.";
  const recommendation = displaced
    ? "I’ll set aside a little time for " +
      displaced.name.toLowerCase() +
      " before opening a social app."
    : longer.length > 1
      ? "I’ll choose a stopping point before I open a social app."
      : data.priorities?.length
        ? "I’ll make room for " +
          data.priorities[0].toLowerCase() +
          " in my plans this week."
        : "I’ll write down what I came for before opening an app.";
  return {
    title,
    body,
    comparison: pair,
    facts: pair ? facts : facts.filter((f) => f !== body),
    notes,
    recommendation,
    entries,
  };
}
export function forAnalysis(r: Report, includeNotes: boolean) {
  const {
    intent,
    period,
    checks,
    purpose,
    experience,
    achieved,
    continued,
    control,
    satisfaction,
    displaced,
    aligned,
    unintentional,
  } = r;
  return {
    actualMinutes: total(r.apps),
    intendedMinutes: intent,
    differenceMinutes: total(r.apps) - intent,
    selfReportedUnintentionalMinutes: unintentional,
    period,
    checks,
    purpose,
    experience,
    achieved,
    continued,
    control,
    satisfaction,
    displaced,
    aligned,
    ...(includeNotes
      ? { answer: r.answer, value: r.value, apps: rankForAI(r) }
      : {}),
  };
}
function rankForAI(r: Report) {
  return r.apps
    .slice(0, 24)
    .map(({ name, minutes }) => ({ name: name.slice(0, 45), minutes }));
}
export function preferences(data: Data) {
  return {
    priorities: data.priorities,
    reasons: data.reasons,
    usualControl: data.usualControl,
  };
}
