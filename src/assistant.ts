import { useState, useEffect, useRef } from "react";
import { prompt, type Task } from "./prompts";
import { collections } from "./model";
export type Engine = "local" | "device" | "server";
type Session = {
  prompt: (
    message: string,
    options: { signal: AbortSignal },
  ) => Promise<string>;
  destroy: () => void;
};
const lm = (
  window as Window & {
    LanguageModel?: {
      availability: () => Promise<string>;
      create: () => Promise<Session>;
    };
  }
).LanguageModel;
export async function engine(): Promise<Engine> {
  if (import.meta.env.BASE_URL === "/") {
    try {
      const response = await fetch("/api/assistant", {
        signal: AbortSignal.timeout(3000),
      });
      if (
        response.ok &&
        response.headers.get("Content-Type")?.includes("application/json") &&
        (await response.json()).enabled
      )
        return "server";
    } catch {
      /* static hosting */
    }
  }
  try {
    if ((await lm?.availability()) === "available") return "device";
  } catch {
    /* no installed model */
  }
  return "local";
}
export function disclosure(ai: Engine, what: string) {
  if (ai === "device")
    return "AI uses an installed browser model. Your data stays on this device.";
  if (ai === "server")
    return (
      "Choosing Gemini sends " +
      what +
      " to Google through the HOURS server. Omit sensitive details."
    );
  return "Local mode uses on-device text recognition and simple rules. Generative AI is off.";
}
export async function ask<T extends Task>(
  ai: Engine,
  task: T,
  context: unknown,
  image?: string,
) {
  const text = JSON.stringify(context);
  let value;
  if (ai === "device" && lm) {
    const session = await lm.create();
    try {
      const result = await session.prompt(prompt(task, text), {
        signal: AbortSignal.timeout(40000),
      });
      value = JSON.parse(
        result
          .replace(/^```(?:json)?/, "")
          .replace(/```$/, "")
          .trim(),
      );
    } finally {
      session.destroy();
    }
  } else if (ai === "server") {
    const res = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task, context: text, image }),
      signal: AbortSignal.timeout(40000),
    });
    if (!res.ok) throw Error((await res.json()).error);
    value = await res.json();
  } else throw Error("AI is unavailable here. You can continue manually.");
  const { z } = await import("zod");
  const textField = z.string().trim().min(1).max(1000),
    title = z.string().trim().min(1).max(100),
    minutes = z.number().int().min(1).max(120);
  const sentence = z.string().trim().min(1).max(280);
  const interpretation = z.object({
    observation: sentence,
    interpretation: sentence,
    limitation: sentence,
    recommendation: sentence.max(240),
  });
  const schema = {
    report: z.object({
      apps: z
        .array(
          z.object({ name: title, minutes: z.number().int().min(0).max(1440) }),
        )
        .max(30),
    }),
    mirror: z.object({ insight: textField, question: textField }),
    receipt: interpretation,
    weekly: interpretation,
    library: z.object({
      title,
      summary: textField,
      category: z.enum(collections),
      minutes,
      similar: z.string().max(100),
    }),
    offline: z.object({
      title,
      steps: textField,
      minutes,
      source: z.string().max(100),
    }),
  };
  const checked = schema[task].safeParse(value);
  if (!checked.success)
    throw Error(
      "The AI response was incomplete. Try again or continue manually.",
    );
  return checked.data as import("zod").infer<(typeof schema)[T]>;
}
export type ReadProgress = { stage: string; percent?: number };
export function useJob() {
  const [progress, setProgress] = useState<ReadProgress>();
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  async function run<T>(
    message: string,
    work: () => Promise<T>,
    done: (result: T) => void,
  ) {
    setError("");
    setProgress(undefined);
    setPending(message);
    try {
      const value = await work();
      if (active.current) done(value);
    } catch (e) {
      if (active.current)
        setError(
          e instanceof Error && e.message.length < 120
            ? e.message
            : "That didn’t work. Try again or enter the details yourself.",
        );
    } finally {
      if (active.current) setPending("");
    }
  }
  return { run, pending, error, setError, progress, setProgress };
}
export async function compress(file: File, size = 1650) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 12 * 1024 * 1024
  )
    throw Error("Choose a JPG, PNG or WebP image under 12 MB.");
  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw Error("This image could not be opened. Try another screenshot.");
  }
  const ratio = Math.min(1, size / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * ratio);
  canvas.height = Math.round(image.height * ratio);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL("image/jpeg", size > 800 ? 0.9 : 0.76);
}
export async function readText(
  image: string,
  report?: (update: ReadProgress) => void,
) {
  report?.({ stage: "Preparing text recognition…" });
  const { createWorker, OEM } = await import("tesseract.js");
  const base = new URL(import.meta.env.BASE_URL + "ocr/", location.href).href;
  const worker = await createWorker("eng", OEM.LSTM_ONLY, {
    workerPath: base + "worker.js",
    corePath: base + "core.js",
    langPath: base,
    workerBlobURL: false,
    logger: ({ status, progress }) => {
      const names: Record<string, string> = {
        "loading tesseract core": "Loading reader…",
        "initializing tesseract": "Starting reader…",
        "loading language traineddata": "Loading English text model…",
        "initializing api": "Preparing image…",
        "recognizing text": "Reading text on device…",
      };
      if (names[status])
        report?.({
          stage: names[status],
          percent:
            status === "recognizing text" && Number.isFinite(progress)
              ? Math.round(progress * 100)
              : undefined,
        });
    },
  });
  try {
    return (await worker.recognize(image)).data.text.trim();
  } finally {
    await worker.terminate();
  }
}
