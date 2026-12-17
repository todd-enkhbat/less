# LESS

**Consume less. Utilise more.**

[Open the public app](https://todd-enkhbat.github.io/less/) · [Development record](docs/development.md) · [Test evidence](docs/testing.md) · [Project milestone](https://github.com/todd-enkhbat/less/milestone/1)

LESS is a mobile-first prototype for reflecting on social media time and doing something with the ideas we save. It never connects to a social account or monitors the device in the background.

[![LESS dashboard showing a sample day and a suggestion to try a saved recipe](docs/screens/09-overview-final.png)](https://todd-enkhbat.github.io/less/)

## A two-minute walkthrough

1. On **Home**, compare Day with Week. The sample day totals 3h 16m across four apps. Arrow keys move between chart bars.
2. Open **Mirror**, answer the question, and save the reflection. Open the **Attention receipt**, rate the experience, write a takeaway and download a copy. Saving the receipt keeps the rating with that day.
3. In **Library**, open the lemon ricotta pasta idea. Select **Try it offline**. Start the activity, leave the screen and log a note when you come back.
4. Open **Profile** using the initial in the top right or the phone navigation. Select **Use my own data** for a separate, blank space. Choose **Add screen time**, upload a daily screenshot, select **Read on device** and check the suggested rows. Manual entry also works.
5. Export your records from Profile or clear the current space. The demo has a separate reset.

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
| Mirror and receipt | Calculations, context-specific questions and satisfaction-based feedback. | Request an observation, question or personal reflection. |
| Library | Text recognition, keyword categories, short extracts and similar-title checks. | Ask for an image or text summary, category, duration and possible duplicate. |
| Offline | Filter saved ideas by time and mood, with a small set of alternatives. | Ask for a specific activity using matching saved ideas. |

An already available browser language model can also supply text suggestions on compatible devices. No model download is triggered automatically. Profile shows which processing mode is active. The deployed site has no hosted Gemini credential. It uses local techniques by default. No payment or authentication is required.

### Optional Gemini setup

1. Create a development key in [Google AI Studio](https://aistudio.google.com/apikey). Copy `.env.example` to `.env.local` and fill in `GEMINI_API_KEY` on the server machine. Keep it out of version control and browser environment variables.
2. Restart `npm run dev` and check Profile. The Gemini actions appear only when the server reports a configured key. A configured key can still fail if the model or quota is unavailable.
3. Start with synthetic data and review the [prompt and evaluation notes](docs/prompts.md). Adjust `GEMINI_MODEL` if needed. The server calls the Gemini API and validates request shape. The client checks the output schema before applying suggestions.

The test server is for development. For a hosted AI version, serve [the handler](api/assistant.ts) at the same origin as the app under `/api/assistant` and deploy at the site root. Apply authentication or abuse controls, shared rate limits, spending limits and a reviewed data policy before offering a public model endpoint. Static Pages cannot execute that handler.

## Data handling

Report images are held in the open form. Saving a report stores the reviewed numbers. Library uploads store a compressed copy and any saved transcription in this browser. Reports, ratings, notes, plans and journal entries also use local storage. Browser storage has a quota, can be cleared, and is readable by others using the same browser profile. Export before clearing. There is no cloud sync or import workflow.

The site serves its own fonts, artwork and OCR files. A saved link is opened only when chosen. In server mode, explicit Gemini actions transmit the fields described beside the action through the server to Google. The app does not retain server-side input files. Review [Google's Gemini API terms](https://ai.google.dev/gemini-api/terms) before using non-synthetic material. Keep private screenshots, credentials and research notes out of this public repository.

## Editing the prototype

| Change | File |
| --- | --- |
| Demo reports, calculations, categories and matching | [src/model.ts](src/model.ts) |
| Navigation, storage, personal settings | [src/App.tsx](src/App.tsx), [src/ui.tsx](src/ui.tsx) |
| Chart and dashboard | [src/Home.tsx](src/Home.tsx) |
| Report editor, Mirror and receipt | [src/Mirror.tsx](src/Mirror.tsx) |
| Saved content and activity rules | [src/Library.tsx](src/Library.tsx), [src/Offline.tsx](src/Offline.tsx) |
| Prompts and model adapter | [src/prompts.ts](src/prompts.ts), [src/assistant.ts](src/assistant.ts), [api/assistant.ts](api/assistant.ts) |
| Typography, layout and motion | [src/style.css](src/style.css) |

The [product brief](PRODUCT.md) records the open research questions. The [development record](docs/development.md) explains the role of AI assistance and the difference between sample data and evidence.

See [design notes](DESIGN.md) and [third-party notices](docs/licenses/) for the visual system and bundled software and font licences.
