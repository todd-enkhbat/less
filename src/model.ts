export type Usage = { name: string; minutes: number };
export type Report = {
  apps: Usage[];
  intent: number;
  hours?: number[];
  satisfaction?: number;
  value?: string;
  answer?: string;
  insight?: string;
  question?: string;
  reflection?: string;
};
export const collections = [
  "Recipes",
  "Fitness",
  "Creative",
  "Travel",
  "Education",
  "Fashion",
  "Other",
] as const;
export type Category = (typeof collections)[number];
export type Item = {
  id: string;
  title: string;
  category: Category;
  notes: string;
  image?: string;
  url?: string;
  minutes: number;
  summary?: string;
  ai?: boolean;
};
export type Activity = {
  title: string;
  steps: string;
  minutes: number;
  source?: string;
  ai?: boolean;
};
export type Entry = Activity & { date: string; id: string; reflection: string };
export type Data = {
  name: string;
  intent: number;
  reports: Record<string, Report>;
  items: Item[];
  log: Entry[];
  plan?: Activity;
};
export const art = (key: string) =>
  import.meta.env.BASE_URL + "art/" + key + ".webp";
export const duration = (m: number) =>
  m < 60
    ? m + "m"
    : Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : "");
export const total = (apps: Usage[]) =>
  apps.reduce((sum, a) => sum + a.minutes, 0);
export const dayKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export function move(date: string, days: number) {
  const d = new Date(date + "T12:00:00");
  d.setDate(d.getDate() + days);
  return dayKey(d);
}
export function label(
  date: string,
  format: Intl.DateTimeFormatOptions = {
    weekday: "long",
    day: "numeric",
    month: "long",
  },
) {
  return new Date(date + "T12:00:00").toLocaleDateString("en-GB", format);
}
export function rank(apps: Usage[]) {
  const names = new Map<string, Usage>();
  for (const a of apps) {
    const key = a.name.trim().toLowerCase();
    const prior = names.get(key);
    names.set(key, {
      name: prior?.name ?? a.name.trim(),
      minutes: (prior?.minutes ?? 0) + a.minutes,
    });
  }
  return [...names.values()].sort((a, b) => b.minutes - a.minutes);
}
export function week(reports: Data["reports"], date: string) {
  const days = Array.from({ length: 7 }, (_, i) => move(date, i - 6));
  const entries = days.map((d) => reports[d]).filter(Boolean);
  return {
    days,
    count: entries.length,
    apps: rank(entries.flatMap((r) => r.apps)),
    intent: entries.reduce((n, r) => n + r.intent, 0),
  };
}
export function demo(): Data {
  const today = dayKey();
  const reports: Data["reports"] = {};
  const hours = [
    3, 1, 0, 0, 0, 0, 2, 9, 17, 6, 4, 9, 22, 13, 7, 3, 8, 15, 11, 19, 25, 16, 6,
    0,
  ];
  const times = [
    139,
    182,
    113,
    230,
    199,
    171,
    149,
    224,
    161,
    132,
    219,
    185,
    222,
    hours.reduce((a, b) => a + b),
  ];
  times.forEach((time, i) => {
    const last = i === times.length - 1;
    const first = last ? 76 : Math.round(time * (0.28 + (i % 5) * 0.036));
    const second = last ? 51 : Math.round(time * 0.26);
    const third = last ? 39 : Math.round(time * 0.21);
    reports[move(today, i - times.length + 1)] = {
      intent: 150,
      apps: ["Instagram", "TikTok", "YouTube", "Pinterest"].map((name, j) => ({
        name,
        minutes: [first, second, third, time - first - second - third][j],
      })),
      hours: last ? hours : undefined,
      satisfaction: last ? undefined : 3 + (i % 3),
      value: last ? "" : "I found a new idea to try this weekend.",
    };
  });
  return {
    name: "Maya",
    intent: 150,
    reports,
    log: [],
    items: [
      {
        id: "pasta",
        title: "Lemon ricotta pasta",
        category: "Recipes",
        notes:
          "Cook spaghetti and reserve a cup of water. Mix ricotta, lemon zest, a squeeze of juice and parmesan. Toss off the heat with a splash of pasta water. Finish with basil and black pepper.",
        minutes: 30,
        image: art("pasta"),
      },
      {
        id: "sketch",
        title: "A page of botanical sketches",
        category: "Creative",
        notes:
          "Pick a leaf and a pencil. Follow its edges without lifting the pencil. Draw it again from another angle and shade just one side.",
        minutes: 15,
        image: art("sketch"),
      },
      {
        id: "yoga",
        title: "A gentle stretch",
        category: "Fitness",
        notes:
          "Unroll a mat. Sit comfortably, relax your shoulders and take a few easy breaths. Try a gentle side stretch on each side at your own pace.",
        minutes: 15,
        image: art("yoga"),
      },
      {
        id: "village",
        title: "A slow walk with a camera",
        category: "Travel",
        notes:
          "Take a new route through your neighbourhood. Look for three patches of light and photograph each one from two different angles.",
        minutes: 60,
        image: art("village"),
      },
    ],
  };
}
export const blank = (): Data => ({
  name: "",
  intent: 120,
  reports: {},
  items: [],
  log: [],
});
export function observe(r: Report) {
  const first = rank(r.apps)[0];
  const time = total(r.apps);
  if (!time) return "You recorded a day without social media.";
  if (r.insight) return r.insight;
  if (r.hours) {
    const evening = r.hours.slice(18).reduce((s, m) => s + m, 0);
    return (
      Math.round((100 * evening) / time) +
      "% of your social time was after 6 pm."
    );
  }
  return (
    first.name +
    " took up " +
    Math.round((first.minutes / time) * 100) +
    "% of your social time."
  );
}
export function question(r: Report) {
  if (r.question) return r.question;
  if (!total(r.apps)) return "What else held your attention?";
  return r.hours
    ? "What drew you back then?"
    : "What took you to " + rank(r.apps)[0].name + "?";
}
export function comparison(r: Report) {
  const diff = total(r.apps) - r.intent;
  return diff === 0
    ? "Your time matched your plan."
    : "You spent " +
        duration(Math.abs(diff)) +
        (diff > 0 ? " more" : " less") +
        " than planned.";
}
export function reflect(r: Report) {
  if (r.reflection) return r.reflection;
  return (
    comparison(r) +
    " " +
    (!r.satisfaction
      ? "Which moments felt worth keeping?"
      : r.satisfaction >= 4
        ? "You felt good about that time. What would you make room for again?"
        : r.satisfaction <= 2
          ? "You wanted more from that time. Next time, try going straight to one saved idea."
          : "Some of that time felt useful. Which part would you choose again?")
  );
}
export function categorise(text: string): Category {
  const rules: [RegExp, Category][] = [
    [
      /cook|pasta|recipe|dinner|bake|salad|baking|rice|soup|bread|lemon|food|meal|cake|chicken|sauce|lunch|coffee|breakfast/i,
      "Recipes",
    ],
    [
      /yoga|run\b|workout|stretch|fitness|walk|pilates|exercise|cycling/i,
      "Fitness",
    ],
    [
      /sketch|paint|draw|art\b|journal|photo|craft|knit|guitar|design|pottery/i,
      "Creative",
    ],
    [/travel|trip|hotel|destination|beach|itinerary|city|visit/i, "Travel"],
    [
      /learn|book|lesson|study|course|exam|lecture|language|tutorial/i,
      "Education",
    ],
    [/style|outfit|wardrobe|fashion|dress|shirt|jeans/i, "Fashion"],
  ];
  return rules.find(([exp]) => exp.test(text))?.[1] ?? "Other";
}
export function similar(
  item: Pick<Item, "title" | "notes" | "url">,
  items: Item[],
) {
  const terms = (text: string) =>
    new Set(
      text
        .toLowerCase()
        .match(/[\p{L}\p{N}]{3,}/gu)
        ?.filter(
          (x) =>
            !["the", "and", "for", "with", "from", "this", "that"].includes(x),
        ),
    );
  const a = terms(item.title || item.notes.slice(0, 100));
  return items.filter((i) => {
    if (item.url && i.url === item.url) return true;
    const b = terms(i.title);
    const common = [...b].filter((x) => a.has(x)).length;
    return common > 0 && common / Math.max(a.size, b.size) >= 0.5;
  });
}
export function parseReport(text: string): Usage[] {
  const names = [
    "Instagram",
    "TikTok",
    "YouTube",
    "Pinterest",
    "Facebook",
    "Reddit",
    "Snapchat",
    "WhatsApp",
    "Threads",
    "Telegram",
    "LinkedIn",
    "Discord",
    "Twitter",
    "Messenger",
    "WeChat",
    "Bluesky",
    "X",
  ];
  const rows = text
    .split(/\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  return rank(
    rows.flatMap((s, i) => {
      const name = names.find((n) =>
        new RegExp("\\b" + n + "\\b", "i").test(s),
      );
      if (!name) return [];
      const tail = s.slice(
        s.toLowerCase().indexOf(name.toLowerCase()) + name.length,
      );
      const part = /\d/.test(tail) ? tail : (rows[i + 1] ?? "");
      const h = part.match(/(\d{1,2})\s*(?:hours?|hrs?|h)/i);
      const m = part.match(/(\d{1,3})\s*(?:minutes?|mins?|m)/i);
      const minutes = Number(h?.[1] || 0) * 60 + Number(m?.[1] || 0);
      return minutes > 0 && minutes <= 1440 ? [{ name, minutes }] : [];
    }),
  );
}
