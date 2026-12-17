# Development record

[Public app](https://todd-enkhbat.github.io/less/) · [Version history](https://github.com/todd-enkhbat/less/commits/main/) · [Project tracker](https://github.com/todd-enkhbat/less/milestone/1) · [Screenshots](screens/)

## 16 December 2026 · First working draft

The starting question was whether a person can tell what they received for their attention, then use something they already saved. Duration alone cannot tell us whether a session was worthwhile. The first design pairs a time comparison with a question and lets the person supply the judgement.

### What was built and why

| Stage | Decision and evidence |
| --- | --- |
| [Scope](https://github.com/todd-enkhbat/less/commit/9ee579d) | Translate the brief into editable product goals. Keep the first visit usable without a login or a private report. |
| [Dashboard study](https://github.com/todd-enkhbat/less/commit/1d27a12) | Show one sample day, a chart, an illustrated reflection and an activity. The first screenshot records the layout before all routes were connected. [Initial view](screens/01-overview.png) |
| [Working routes](https://github.com/todd-enkhbat/less/commit/c388075) | Store app minutes once and derive totals across the dashboard, Mirror and receipt. Separate fictional and personal spaces. Let saved ideas become journal entries. [Mirror](screens/02-mirror.png) · [Library](screens/03-library.png) · [Offline](screens/04-offline.png) |
| [Deployment and mobile checks](https://github.com/todd-enkhbat/less/commit/a674676) | Add a local sample label beside the percentage and let arrow keys traverse the graph. Recheck the five destinations and the receipt on a phone-sized viewport. [Home](screens/05-home.png) · [Receipt](screens/06-receipt.png) · [Phone](screens/07-phone.png) |
| [Copy review](https://github.com/todd-enkhbat/less/commit/e90d904) | The first Mirror screen asked three questions for one text box. It now carries the same observation and question from Home. The activity title comes before its source. [Revised Mirror](screens/08-mirror-final.png) · [Revised dashboard](screens/09-overview-final.png) |

### One change in detail

In the earlier draft, the sample insight noticed evening use but the input asked about Instagram. Nothing established that Instagram accounted for the evening minutes. The revised question stays with the time period. A report without hourly detail instead names the most-used app and asks about that app.

| Earlier question | Revised question |
| --- | --- |
| ![Earlier Mirror with several separate questions](screens/02-mirror.png) | ![Revised Mirror with one question about the evening](screens/08-mirror-final.png) |

### Technical problems and resolutions

- Vite initially failed to resolve the unfinished assistant endpoint. The server handler now exists separately from browser code. The public demo can run without a key.
- Playwright initially attempted a second Vite instance and then found a mismatched Chromium build. Reusing a dedicated port and installing the matching headless shell fixed the setup.
- The first automation selector for “Platform 1” also found “Remove platform 1”. Exact accessible names resolved that ambiguity. Another test typed before the editor finished closing. It now waits for dismissal, checks the text, and verifies the saved note on the receipt.
- A static check treated the hash route for adding a report as a missing anchor. The browser test clicked it, uploaded an image, checked the extracted rows and saved them. The hash route also lets a shared link work on static hosting.
- The [first deployment](https://github.com/todd-enkhbat/less/actions/runs/49969035826) looked for the uploaded site before GitHub could find it. Separate build and publish jobs succeeded in the [next run](https://github.com/todd-enkhbat/less/actions/runs/49969171586). The [revised app](https://github.com/todd-enkhbat/less/actions/runs/49969279809) also deployed.

### Evidence and contribution boundaries

The product concept, feature requirements, tagline and design direction came from the supplied brief. Codex assisted with design, implementation, artwork generation, testing, deployment and this log. This draft was built in Codex with an optional Google AI Studio key integration. No Google AI Studio build session or live Gemini results were recorded. [The prompts](prompts.md) are implementation artefacts. [Artwork prompts](artwork.md) document the generated illustrations and photographs.

The fictional reports and automated checks demonstrate software behaviour. They provide no evidence that LESS changes a person's habits. No consumer interviews or independent usability results were supplied. The project owner should record their own decisions and reflections, verify the applicable course rules and disclose assistance as required.

## Continuing the record

Copy this table for each review. Keep raw participant material outside the public repo. Link only anonymised, approved evidence.

| Field | Entry to make |
| --- | --- |
| Date and contributor | Who made or evaluated the change? |
| Question | What were you trying to learn? |
| Input | Which prompt, observation or test case did you use? |
| Observation | What actually happened? Include a redacted capture or commit link. |
| Interpretation | What might explain the result? What else could explain it? |
| Decision | What did you keep, revise or remove, and why? |
| Retest | Which result would change your mind? |

The [test record](testing.md) lists verified behaviour and gaps. The outstanding issues cover [device reports](https://github.com/todd-enkhbat/less/issues/2), [Gemini evaluation](https://github.com/todd-enkhbat/less/issues/3) and [user research](https://github.com/todd-enkhbat/less/issues/4).
