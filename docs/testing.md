# Verification record

**16 December 2026, New York time** · [App revision e90d904](https://github.com/todd-enkhbat/less/commit/e90d904) · [Successful deployment](https://github.com/todd-enkhbat/less/actions/runs/49969279809)

## Automated checks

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
