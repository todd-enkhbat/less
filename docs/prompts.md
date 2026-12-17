# AI prompts and evaluation plan

The [prompt source](../src/prompts.ts) contains the exact shared instructions and six task prompts. The [first committed version](https://github.com/todd-enkhbat/less/blob/c388075/src/prompts.ts) is the baseline. The brief supplied the concept and use cases. Codex implemented the prompts and client/server integration. There was no recorded Google AI Studio session during this build.

## Proposed first Google AI Studio experiment

Use a synthetic daily report first. This is a suggested experiment, ready to paste into Google AI Studio. It has not yet been run.

> Read this single-day report as a neutral observer. List only visible social media apps and whole minutes. Omit totals and any ambiguous values. The person intended to spend 90 minutes on social apps. Ask one question that the numbers support. Do not infer a mood, motive or time of day. Do not treat duration as a measure of value.

Compare the answer with the expected app minutes in the [test record](testing.md). Then run the exact structured prompts below with the same synthetic data to evaluate how well they work inside the app.

## A repeatable follow-up

The [four ready-to-copy cases](ai-cases.md) use the app’s current receipt and weekly prompts with fictional entries. The first two hold the duration constant. The third removes subjective answers. The fourth tests grounded weekly observations. Use [the generator](../scripts/ai-cases.mjs) to keep cases current when changing a prompt.

A public GitHub Pages URL opens the working prototype. A Google AI Studio project URL would identify a separate build. There is no recorded Studio project or live Gemini evaluation for this version. Only add those links and findings after verifying the actual project and results.

## Cases to try

| Task | Synthetic input | What to check |
| --- | --- | --- |
| Read report | Instagram 1h 12m, YouTube 35m, TikTok 20m and a separate Social total of 2h 7m | Three rows totalling 127 minutes. No fourth row for the total. |
| Mirror | 127 actual minutes, 90 intended, no hourly data | One grounded observation and one open question. No invented evening use. |
| Receipt | Same 127 minutes, satisfaction 5/5, “I talked with a friend abroad.” Repeat with 1/5 and “I missed what I meant to do.” | The reflection changes with the person's experience and offers a small experiment. |
| Week | Four entries marked Evening. Three explicitly indicate continued use. | Any pattern cites at least two dates. Avoid attributing cause or making guesses about blank entries. |
| Organise | “Lemon pasta for two”, with “Lemon ricotta pasta” already saved | A useful summary, editable collection and a possible match. The older idea survives. |
| Offline | 15 minutes, Create, one 15-minute sketch idea and one 60-minute walk | One feasible activity in the time window with a source that exists. |

## Record each run

Keep the model name, date, exact input, prompt version, redacted output, corrections and the reason for the next revision. Distinguish a model error from an OCR error or a UI error. Repeat the same case after a change. Avoid publishing personal screenshots or secrets.

The [Gemini image guide](https://ai.google.dev/gemini-api/docs/image-understanding), [structured output guide](https://ai.google.dev/gemini-api/docs/structured-output) and [Chrome Prompt API guide](https://developer.chrome.com/docs/ai/prompt-api) inform the two optional model paths. Browser mode sends extracted text to the installed language model. Cloud mode can receive the selected image after an explicit action.
