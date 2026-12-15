// Run with Node's tsx hook against the local database after db:init.
// Only the HTTP response is simulated. The SDK, tool and database query run normally.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { respond } = require("../lib/assistant.ts");
const { db } = require("../lib/db.ts");
const native = global.fetch;
process.env.GOOGLE_GENERATIVE_AI_API_KEY = "mock";
let called = false;
try {
  global.fetch = async (url, init) => {
    const payload = JSON.parse(init.body);
    called = payload.tools[0].functionDeclarations[0].name === "check_schedule";
    return Response.json({
      candidates: [
        {
          index: 0,
          finishReason: "STOP",
          content: {
            role: "model",
            parts: [
              {
                functionCall: {
                  name: "check_schedule",
                  args: {
                    action: "book",
                    doctor: "kashif",
                    day: "2026-12-18",
                    time: "15:30",
                  },
                },
              },
            ],
          },
        },
      ],
      usageMetadata: {
        promptTokenCount: 30,
        candidatesTokenCount: 10,
        totalTokenCount: 40,
      },
    });
  };
  const answer = await respond(
    "hira",
    "A molar check would suit me later in the week",
    { messages: [] },
    [],
  );
  assert.ok(called);
  assert.equal(
    answer.reply.offer?.start,
    "2026-12-18T15:30",
    JSON.stringify(answer),
  );
  console.log("SDK tool call and live slot lookup passed");
  global.fetch = async () => new Response("unavailable", { status: 503 });
  const fallback = await respond(
    "hira",
    "Book Nadia on Friday at 11",
    { messages: [] },
    [],
  );
  assert.match(fallback.reply.warning, /unavailable/);
  assert.equal(fallback.reply.offer.start, "2026-12-18T11:00");
  console.log("Provider failure fallback passed");
} finally {
  global.fetch = native;
  await db.$disconnect();
}
