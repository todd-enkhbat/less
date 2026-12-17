# Development record

[Public app](https://todd-enkhbat.github.io/less/) · [Version history](https://github.com/todd-enkhbat/less/commits/main/) · [Project tracker](https://github.com/todd-enkhbat/less/milestone/1) · [Screenshots](screens/)

## 16 December 2026 · Showing the work

[Time Studio](https://todd-enkhbat.github.io/less/#mirror/studio) · [Implementation](https://github.com/todd-enkhbat/less/commit/43e7592) · [Updated Home](screens/19-home-studio.png)

The [29-second walkthrough](HOURS-walkthrough.mp4) records the fictional demo in Chromium, from the launch screen through the calculation and into a timed sketching activity. The recording held the initial script for 880 milliseconds to make the launch visible.

The design question was how to let someone inspect the reasoning behind a screen time total. The first draft showed a total and a chart. The new version lets the reader check each input, follow the addition and try an alternative. It keeps the original report separate from the experiment.

### Which waits should be visible?

| Launch | Real text recognition | Editable result |
| --- | --- | --- |
| ![Opening screen with an orbiting marker](screens/22-launch.png) | ![Reading a fictional screenshot on device](screens/23-reading.png) | ![Three editable entries and the sum of their minutes](screens/24-report.png) |

The launch screen appears while the app loads. The first render dismisses it. A retry control covers failed requests and slow connections. For the launch capture, the browser test held the application script so the intermediate state could be inspected. The production app has no minimum wait.

The screenshot reader emits stages for reader startup, loading the English model and recognising text. The progress bar is indeterminate until the recognition engine provides a fraction. A test captured an editor briefly showing the dashboard underneath. Removing the translucent opening frame and preventing focus changes from replaying the transition kept the text readable.

### Inspecting and using the result

[![Time Studio showing the four platform totals and a projection for five days a week](screens/20-time-studio.png)](https://todd-enkhbat.github.io/less/#mirror/studio)

- **Calculation playback.** In the fictional report, 76 + 51 + 39 + 30 = 196 minutes. Each segment shows the corresponding share. The calculation runs immediately on the device. Playback visualises the steps on request. The first version ran continuously. Pause, Previous and Next let the user inspect one step at a time. [Phone view](screens/21-calculation.png)
- **Planning.** Setting aside 30 minutes on five days would allow 150 minutes per week, or ten hours over four weeks. This is conditional on repeating the choice. No savings have been measured. Only a confirmed change updates the starting intention for future reports.
- **Offline use.** The selected window filters saved ideas and can be sent to Offline Mode. A voluntary [timer](screens/25-timer.png) uses the device clock so leaving the tab does not lose the countdown. It stays silent. Completion is logged by the person. Journal durations remain labelled as planned time.
- **Documentation.** The [weekly review](screens/26-weekly-review.png) previews the printable report. It includes coverage, daily values, averages and an offline summary. Journal notes, app names and screenshots stay out. Activity titles and a saved next step are opt-in.

Codex designed, implemented and tested this iteration from a request for a richer app and visible calculations. The sample data and recorded browser checks demonstrate software behaviour. Whether a person finds the explanation helpful still needs user research.

## 16 December 2026 · HOURS

The app now uses the name HOURS and greets Steven in the fictional demo. The current [dashboard](screens/16-hours.png), [phone view](screens/17-hours-phone.png) and [receipt](screens/18-hours-receipt.png) show the updated identity. Earlier screenshots preserve each stage as it appeared. The published address and browser storage keys remain unchanged to preserve shared links and saved entries.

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

## 16 December 2026 · A second pass on intentional use

[Working revision](https://github.com/todd-enkhbat/less/commit/7e10b0e) · [Updated dashboard](screens/10-dashboard.png) · [Open the weekly Mirror](https://todd-enkhbat.github.io/less/#mirror/week)

The follow-up design discussion raised a question about measurement. If a person spends 90 minutes online after planning 30, what can a dashboard safely say? The difference is 60 minutes. The person might have chosen to stay, lost track of time, or done a bit of both. LESS now asks for a separate estimate and accepts either zero or no answer.

### Design decisions

| Question | Decision | How to check it |
| --- | --- | --- |
| How can two people have very different experiences in the same time? | Put two fictional three-hour entries in the demo. A drawing lesson met the plan. A short break continued for 150 minutes beyond it, of which the person marked 105 as unintentional. | Open each receipt in [the weekly comparison](screens/11-week.png). Change a rating and revisit the chart. |
| What does progress mean? | Include satisfaction and control beside time. Surface recurring answers, days that supported chosen priorities and any displaced activity. The person can edit or dismiss a suggested next step. | Change the selected measure and week. Save an idea, edit it on Home and remove it. |
| Which details need to be collected? | Keep the personal setup optional. Put more detailed questions behind **More context**. Keep a new Library screenshot only by explicit choice. | Skip setup, add a report and leave ratings blank. Save an extracted note without an image. Inspect the exported data. |
| What belongs in a model request? | Require permission and an explicit action. Send structured answers for weekly analysis, excluding names, app titles, screenshots and written notes. Receipt analysis may use the day's app names and written answers. | Compare the [synthetic cases](ai-cases.md). The automated test simulates a model to check consent, invalid replies and corrections. |
| Which parts of the concept remain hypotheses? | Keep the LESS identity and existing Library and Offline journeys. Display the proposed subscription and university option separately in Profile. | Check that the prototype offers no payment form or locked routes. Test value and price with participants before committing to either. |

### A receipt that works on a phone

The first expanded receipt listed every field in sequence. At 390 × 844 the reader reached the bottom of the screen before seeing how to answer or save. The revision keeps the key numbers together, collapses the remaining detail and places Reflect and Save in a persistent footer. Reflect moves keyboard focus as well as the viewport. The shortcut changes to Receipt when the form comes into view.

| First attempt | Revised receipt | After choosing Reflect |
| --- | --- | --- |
| ![First expanded phone receipt with controls below the viewport](screens/12-receipt-study.png) | ![Revised phone receipt with shortcuts and visible Save](screens/13-receipt-phone.png) | ![Optional answers with a shortcut back to the receipt](screens/14-questions-phone.png) |

[Wide receipt with live preview](screens/15-receipt-wide.png)

### What broke and how it was checked

- Keeping an invisible print copy in the page duplicated a saved note in the browser tests. The print copy now exists only during printing. A Chromium PDF of the fictional day fit on one A4 page with the collapsed fields included.
- The weekly chart initially supplied an accessible label that differed from the visible time and weekday. The automated accessibility scan flagged this on both layouts. Using the visible words as the name and the full date, value and plan as the description resolved the mismatch.
- A label-based test could not locate the editable model interpretation. The browser accessibility tree exposed a textbox named Interpretation. The revised test uses that role and name, saves the correction, reloads it and confirms that changing a rating clears the stale interpretation.
- Earlier personal reports and edits remain in their original browser storage. Existing demo data may lack the new example pair. Opening a private window shows the current fictional week without changing previous work.

Codex implemented and tested these changes from the supplied discussion. These are design decisions and software checks. Consumer reactions and live model quality remain open questions. [Test evidence](testing.md) records the distinction.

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
