import type { IncomingMessage, ServerResponse } from "node:http";
import { prompt, tasks, type Task } from "../src/prompts.ts";
import { z } from "zod";
const request = z.object({
  task: z.enum(Object.keys(tasks) as Task[]),
  context: z.string().max(16000),
  image: z
    .string()
    .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)
    .max(3000000)
    .optional(),
});
const quota = new Map<string, number[]>();
type RequestWithBody = IncomingMessage & { body?: unknown };
async function read(req: RequestWithBody) {
  if (req.body !== undefined)
    return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  let text = "";
  for await (const data of req) {
    text += data;
    if (text.length > 3100000) throw Error();
  }
  return JSON.parse(text);
}
export default async function handler(
  req: RequestWithBody,
  res: ServerResponse,
  env: Record<string, string | undefined> = process.env,
) {
  const reply = (status: number, data: unknown) => {
    res.statusCode = status;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(data));
  };
  const key = env.GEMINI_API_KEY;
  if (req.method === "GET") return reply(200, { enabled: Boolean(key) });
  if (!key) return reply(503, { error: "AI is off on this server." });
  if (
    req.method !== "POST" ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return reply(400, { error: "Use JSON." });
  if (
    req.headers.origin &&
    new URL(req.headers.origin, "https://invalid").host !== req.headers.host
  )
    return reply(403, { error: "Use the same origin." });
  const ip = req.socket.remoteAddress ?? "unknown";
  const now = Date.now();
  for (const [addr, list] of quota)
    if (list.at(-1)! < now - 60000) quota.delete(addr);
  const hits = (quota.get(ip) || []).filter((n) => n > now - 60000);
  if (hits.length >= 10)
    return reply(429, { error: "Wait a minute before another request." });
  quota.set(ip, [...hits, now]);
  let body;
  try {
    body = request.parse(await read(req));
  } catch {
    return reply(400, { error: "Try less text or a smaller screenshot." });
  }
  try {
    const parts: unknown[] = [{ text: prompt(body.task, body.context) }];
    if (body.image)
      parts.push({
        inlineData: { mimeType: "image/jpeg", data: body.image.split(",")[1] },
      });
    const model = env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" +
        encodeURIComponent(model) +
        ":generateContent",
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: body.task === "report" ? 0 : 0.45,
          },
        }),
        signal: AbortSignal.timeout(35000),
      },
    );
    if (!response.ok) throw Error();
    const result = await response.json();
    return reply(
      200,
      JSON.parse(
        result.candidates[0].content.parts
          .filter((p: { thought?: boolean }) => !p.thought)
          .map((p: { text: string }) => p.text)
          .join(""),
      ),
    );
  } catch {
    return reply(502, {
      error: "Gemini could not finish. Retry or use the local tools.",
    });
  }
}
