import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/assistant.ts";
function invoke(body, env = {}, method = "POST") {
  const req = {
    method,
    body,
    headers: { "content-type": "application/json" },
    socket: {},
  };
  const res = {
    setHeader() {},
    end(data) {
      this.body = JSON.parse(data);
    },
  };
  return handler(req, res, env).then(() => res);
}
test("no key gives transparent local mode", async () => {
  assert.equal((await invoke({}, {}, "GET")).body.enabled, false);
  assert.equal((await invoke({})).statusCode, 503);
});
test("bad request and bad image rejected before inference", async () => {
  const env = { GEMINI_API_KEY: "test-only" };
  assert.equal(
    (await invoke({ task: "unknown", context: "x" }, env)).statusCode,
    400,
  );
  assert.equal(
    (await invoke({ task: "mirror", context: "x", image: "wrong" }, env))
      .statusCode,
    400,
  );
});
test("simulated Gemini call passes image and returns only structured response", async (t) => {
  const stub = { apps: [{ name: "Instagram", minutes: 12 }] };
  const fetchMock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      candidates: [{ content: { parts: [{ text: JSON.stringify(stub) }] } }],
    }),
  );
  const result = await invoke(
    { task: "report", context: "{}", image: "data:image/jpeg;base64,YWJj" },
    { GEMINI_API_KEY: "test-only" },
  );
  assert.deepEqual(result.body, stub);
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(url.includes("test-only"), false);
  assert.equal(options.headers["x-goog-api-key"], "test-only");
  assert.equal(
    JSON.parse(options.body).contents[0].parts[1].inlineData.data,
    "YWJj",
  );
});
