# HOURS

**Consume less. Utilise more.**

[Open the public app](https://todd-enkhbat.github.io/less/) · [Time Studio](https://todd-enkhbat.github.io/less/#mirror/studio) · [29-second walkthrough](docs/HOURS-walkthrough.mp4) · [Weekly Mirror](https://todd-enkhbat.github.io/less/#mirror/week) · [Development record](docs/development.md) · [Test evidence](docs/testing.md) · [Project milestone](https://github.com/todd-enkhbat/less/milestone/1)

HOURS is a mobile-first prototype for reflecting on social media time and doing something with the ideas we save. It never connects to a social account or monitors the device in the background.

[![HOURS dashboard showing a sample day and a suggestion to try a saved recipe](docs/screens/19-home-studio.png)](https://todd-enkhbat.github.io/less/)

## Follow the calculation

Open [Time Studio](https://todd-enkhbat.github.io/less/#mirror/studio) and choose **Play calculation**. Pause on a step or select a platform to see how much of the day it accounted for. Adjust minutes and days per week to see how much time you could set aside. The projection updates locally and leaves the recorded day untouched.

Try a saved idea that fits the time window. An optional timer in Offline Mode can pause, resume and survive reloads in the same browser. The [weekly Mirror](https://todd-enkhbat.github.io/less/#mirror/week) has a **Weekly review** button for printing or saving a PDF with the browser print dialog. Journal notes are excluded.

## One total, two experiences

The [weekly demo](https://todd-enkhbat.github.io/less/#mirror/week) includes two fictional three-hour days. Open the two entries under **Same time, different experiences**. Both numbers and answers come from editable sample reports.

| | Drawing lesson | Short break |
| --- | --- | --- |
| Actual time | 3h | 3h |
| Intended time | 3h | 30m |
| Time over plan | 0m | 2h 30m |
| Time that felt unintentional | 0m | 1h 45m |
| Satisfaction and sense of control | Both 5/5 | Both 1/5 |

HOURS calculates the difference from the plan. Only the person using the app can supply the second estimate. Leaving it blank excludes that day from the unintentional time average. Entering zero includes it.

[![Seven-day comparison and two equal-duration days with different ratings](docs/screens/11-week.png)](https://todd-enkhbat.github.io/less/#mirror/week)

If you already edited an earlier demo, open the link in a private window for a fresh sample. **Profile → Reset demo** replaces edits in the demo space. Personal reports are stored separately.

## A two-minute walkthrough

1. On **Home**, compare Day with Week. The sample day totals 3h 16m across four apps. Arrow keys move between chart bars.
2. Open **Mirror**, answer the question and save your reflection. Open **Attention receipt** and adjust the purpose, estimated unintentional minutes, satisfaction or control. **More context** holds the optional questions. Save, download the text or print to PDF.
3. Open **Weekly insights** from Home. Choose Time, Unintentional, Satisfaction or Control. Try the previous week, select a day or compare the two receipts. Edit a suggested next step and save it to Home.
4. In **Library**, open the lemon ricotta pasta idea. Choose **Try it offline**. Start the activity and log a note when you come back.
5. In **Profile**, choose **Use my own data** for a separate, blank space. Select **Get started** to set priorities or skip it. Choose **Add screen time**, upload a screenshot, select **Read on device** and check the suggested rows. Manual entry also works.
6. Edit or delete individual days in Mirror. Export or clear records in Profile. [Privacy and AI](https://todd-enkhbat.github.io/less/#profile/privacy) explains processing choices. [Membership](https://todd-enkhbat.github.io/less/#profile/membership) describes a proposed £4.99 monthly option and possible university sponsorship. All features remain open. There is no billing.

## Running locally

Use Node.js 24 or newer and npm. Run the following in the repository.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. For an isolated build and repeatable checks, run the following.

```sh
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:browser
```

The test runner starts or reuses a development server on port 5197. Set `TEST_URL=https://todd-enkhbat.github.io/less/` to repeat the checks on the deployed app. GitHub Actions tests the logic, builds the app, and deploys the static output to Pages. Documentation-only pushes skip deployment.

## What runs where

| Feature | Public demo | Optional Gemini server |
| --- | --- | --- |
| Read screen time | Tesseract.js reads English text locally. Review the detected app names and minutes. | Send one selected screenshot for multimodal extraction. |
| Mirror and receipt | Time calculations, optional questions, guided interpretations and printable receipts. | Request an observation, question or personal reflection. |
| Weekly insights | Seven-day charts, previous-week averages, repeated answers and editable actions. | Request a weekly interpretation from structured entries, excluding written notes, names and images. |
| Library | Text recognition, keyword categories, short extracts and similar-title checks. | Ask for an image or text summary, category, duration and possible duplicate. |
| Offline | Filter saved ideas by time and mood, with a small set of alternatives. | Ask for a specific activity using matching saved ideas. |

An already available browser language model can also supply text suggestions on compatible devices. No model download is triggered automatically. Model actions require **Allow optional AI analysis** in Profile and a separate choice each time. Guided suggestions use local rules. Generative responses are labelled. The deployed site has no hosted Gemini credential. It uses local techniques by default. No payment or authentication is required.

### Optional Gemini setup

1. Create a development key in [Google AI Studio](https://aistudio.google.com/apikey). Copy `.env.example` to `.env.local` and fill in `GEMINI_API_KEY` on the server machine. Keep it out of version control and browser environment variables.
2. Restart `npm run dev` and enable optional AI in Profile. The Gemini actions appear only when the server reports a configured key. A configured key can still fail if the model or quota is unavailable.
3. Start with the [four synthetic test cases](docs/ai-cases.md) and review the [evaluation plan](docs/prompts.md). Adjust `GEMINI_MODEL` if needed. The server calls the Gemini API and validates request shape. The client checks the output schema before applying suggestions.

The test server is for development. For a hosted AI version, serve [the handler](api/assistant.ts) at the same origin as the app under `/api/assistant` and deploy at the site root. Apply authentication or abuse controls, shared rate limits, spending limits and a reviewed data policy before offering a public model endpoint. Static Pages cannot execute that handler.

## Data handling

Report images are held in the open form. Saving a report stores the reviewed numbers. Review the extracted text before saving an idea. The Library keeps a compressed copy of an uploaded image only when selected. Reports, ratings, notes, plans and journal entries also use local storage. Browser storage has a quota, can be cleared, and is readable by others using the same browser profile. Export before clearing. There is no cloud sync or import workflow.

The site serves its own fonts, artwork and OCR files. A saved link is opened only when chosen. In server mode, explicit Gemini actions transmit the fields described beside the action through the server to Google. The app does not retain server-side input files. Review [Google's Gemini API terms](https://ai.google.dev/gemini-api/terms) before using non-synthetic material. Keep private screenshots, credentials and research notes out of this public repository.

## Editing the prototype

| Change | File |
| --- | --- |
| Demo reports, calculations, categories and matching | [src/model.ts](src/model.ts) |
| Navigation, storage, personal settings | [src/App.tsx](src/App.tsx), [src/ui.tsx](src/ui.tsx), [src/Settings.tsx](src/Settings.tsx) |
| Calculation playback, projections and timer | [src/Studio.tsx](src/Studio.tsx), [src/timeMath.ts](src/timeMath.ts) |
| Reading progress and weekly print view | [src/Progress.tsx](src/Progress.tsx), [src/Review.tsx](src/Review.tsx) |
| Chart and dashboard | [src/Home.tsx](src/Home.tsx) |
| Report editor, daily and weekly Mirror | [src/Mirror.tsx](src/Mirror.tsx), [src/Weekly.tsx](src/Weekly.tsx) |
| Receipt, questions and actions | [src/Receipt.tsx](src/Receipt.tsx), [src/Reflection.tsx](src/Reflection.tsx) |
| Interpretation, weekly comparisons and analysis inputs | [src/insights.ts](src/insights.ts) |
| Saved content and activity rules | [src/Library.tsx](src/Library.tsx), [src/Offline.tsx](src/Offline.tsx) |
| Prompts and model adapter | [src/prompts.ts](src/prompts.ts), [src/assistant.ts](src/assistant.ts), [api/assistant.ts](api/assistant.ts) |
| Typography, layout and motion | [src/style.css](src/style.css), [src/reflection.css](src/reflection.css), [src/studio.css](src/studio.css) |

The [product brief](PRODUCT.md) records the open research questions. The [development record](docs/development.md) explains the role of AI assistance and the difference between sample data and evidence.

See [design notes](DESIGN.md) and [third-party notices](docs/licenses/) for the visual system and bundled software and font licences.
