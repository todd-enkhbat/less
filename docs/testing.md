# Verification record

## 16 December 2026 · Time Studio, loading and weekly review

[Working revision](https://github.com/todd-enkhbat/less/commit/43e7592) · [Deployment](https://github.com/todd-enkhbat/less/actions/runs/49976890253) · [Time Studio](https://todd-enkhbat.github.io/less/#mirror/studio)

The production build and 15 Node tests passed. All 28 browser checks passed locally and again on the live site. Fourteen scenarios ran on desktop and phone-sized Chromium. [Additional logic tests](../tests/studio.test.mjs) cover cumulative totals, duplicate platform names, simulation boundaries and clock arithmetic.

| Test | Observed result |
| --- | --- |
| First load | With motion enabled, blocking the entry script exposed a retry button. Restoring the request and pressing Try again returned to the dashboard. |
| Image reading | Real local text recognition on a synthetic image emitted reader setup, English model loading and recognition events. Three rows totalled 127 minutes. The preview updated without a save. |
| Calculation | Enter began the visualisation. Pause, Previous, Next and Resume exposed the first two sums. The largest platform accounted for 38.8% of 196 minutes. |
| Plan | The keyboard changed 15 to 16 minutes. Four days gave 64 minutes a week. Confirming the new three-hour default left the original 150-minute daily intention unchanged. |
| Offline | A five-minute suggestion opened from the simulator. The countdown decreased, paused, survived reload, resumed and reset. The activity appeared in the journal after explicit logging. |
| Weekly review | The preview excluded the private journal note both before and after opting in to activity titles. A separate print check produced a one-page A4 PDF of the sample week in Chromium. Longer reports can span multiple pages. |
| Accessibility | Automated axe checks found no tagged violations on Studio, the review dialog and the timer at the tested sizes. Additional visual checks used 320, 390, 820 and 1440 pixel widths. Phone tests used emulation. |

Loading and calculation playback are distinct. Playback presents local arithmetic on request. Only the text engine provides measured reading progress. The model integration tests continue to use simulated replies.


## 16 December 2026 · HOURS branding

All 12 Node and 20 local Chromium checks passed. Two additional checks cover the default name on phone and desktop. A saved demo using the old default shows Steven, while an identically named personal profile retains its name.

## 16 December 2026 · Weekly Mirror and expanded receipts

[Revision 7e10b0e](https://github.com/todd-enkhbat/less/commit/7e10b0e) · [Successful Pages deployment](https://github.com/todd-enkhbat/less/actions/runs/49973096536) · [Live comparison](https://todd-enkhbat.github.io/less/#mirror/week)

The production build and 12 Node tests passed, including [five checks for interpretation and aggregation](../tests/insights.test.mjs). The [nine browser scenarios](../tests/app.spec.ts) ran at 1440 × 1000 and 390 × 844. All 18 passed locally and all 18 passed again against the public URL in fresh Chromium contexts.

| Area | Observation |
| --- | --- |
| Weekly comparisons | Enter selected a chart day. Both three-hour receipts opened from the same week. Editing control updated the corresponding point. Previous and Next retained the measure. A chosen step survived reload, editing and removal. |
| Personal reports | A 75-minute intention became the default for a new report. A 90-minute entry rejected 91 unintentional minutes and accepted 7. Home showed 15 minutes over plan and 7 felt unintentional. Reducing the report to 4 minutes warned and cleared the invalid estimate. Export, individual deletion and personal reset succeeded. |
| Missing answers | A recorded zero counted towards its measure. Missing answers were excluded. A day with no estimate showed no data for that measure. The test period crossed a year boundary. |
| Screenshot retention | Actual local OCR read a synthetic report. A second upload to the Library saved a text-only item with the default setting. No image data URL appeared in personal storage. |
| Optional AI | A simulated browser model received no request until consent and a separate click. The client rejected an incomplete reply, retried and excluded names, app titles and free text from weekly input. A corrected receipt interpretation survived reload and was cleared when a rating changed. |
| Accessibility and layout | Axe scan results were clear for the five main destinations, weekly Mirror, receipt, setup, privacy and membership under the WCAG 2.0 and 2.1 A/AA tags. Browser inspections at widths of 320, 390, 820 and 1440 pixels found no horizontal overflow in the inspected dashboard, receipt, chart and profile layouts. |
| Print | The sample receipt produced one A4 page in Chromium. Extracted PDF text included the day details, sense of control and proposed action. Long notes and other print engines can paginate differently. |

The Gemini server test used a substituted response. The device model test also used a substitute. No real generative inference was verified. The [four evaluation inputs](ai-cases.md) are ready for a separate run with a live model.

## First draft

**16 December 2026, New York time** · [App revision e90d904](https://github.com/todd-enkhbat/less/commit/e90d904) · [Successful deployment](https://github.com/todd-enkhbat/less/actions/runs/49969279809)

### Automated checks

The seven [logic](../tests/model.test.mjs) and [server](../tests/server.test.mjs) tests passed. They cover recognised app rows, missing and zero days, date boundaries, grouping and similarity, satisfaction, missing credentials, invalid requests and a simulated Gemini response.

All ten [browser tests](../tests/app.spec.ts) passed locally and again at [the public URL](https://todd-enkhbat.github.io/less/). Each of the five scenarios ran once in Chromium at 1440 × 1000 and once at 390 × 844 with mobile and touch emulation. Tests use fresh browser contexts and reduced motion.

| Scenario | Observed result |
| --- | --- |
| Chart and receipt | Keyboard selection changed the period. Arrow keys changed the focused bar. Escape closed the receipt. A text file downloaded. Rating and takeaway survived reload. |
| Personal report | A total over 24 hours was rejected. Corrected entries of 45 and 18 minutes totalled 1h 3m. A Mirror note appeared on the receipt. Switching to the demo and back kept the two spaces independent. |
| Library to journal | A similar title prompted a warning. A saved recipe was found by search. The activity survived reload. A completion note appeared in the journal. A 15-minute creative filter selected the sketch idea. |
| Local screenshot reading | The browser generated a clean synthetic PNG. The real OCR worker extracted 72, 35 and 20 minutes. Saving showed 2h 7m. No Gemini call was involved. |
| Accessibility and fit | All five main routes fit the tested widths. Automated axe checks returned no violations under the WCAG 2.0 and 2.1 A/AA tags on those routes. This is a limited scan, not an accessibility certification. |

For reproduction, see [run instructions](../README.md#running-locally). The test fixture is created in the browser and contains no personal data.

## What remains open

- Check VoiceOver, TalkBack, keyboard-only operation in Safari and physical devices. The current mobile checks are emulated.
- Measure reading accuracy on redacted Apple Screen Time and Android Digital Wellbeing screenshots, including dark mode, clipped text, unfamiliar app names and different languages. Local matching uses a short list of names and English unit patterns. Review all extracted numbers.
- Verify cloud responses with a valid server-side Gemini key and an installed browser model independently. The simulated server test validates request and response handling. It cannot establish model quality, latency, quota or availability.
- Evaluate whether the comparison, language and suggestions feel helpful to actual people. No participant outcomes were measured.
- Offline Mode suggests activities away from the screen. Initial loading still requires a connection. There is no background tracking, account sync or automatic import from social networks.
