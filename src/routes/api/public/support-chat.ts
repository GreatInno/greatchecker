import { createFileRoute } from "@tanstack/react-router";

import { ChatInput, answerWithLocalAi } from "@/lib/support-bot.server";

// Simple per-instance rate limit to discourage abuse of this public endpoint.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, { count: number; start: number }>();

function rateLimited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.start > WINDOW_MS) {
    hits.set(ip, { count: 1, start: now });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });
}

export const Route = createFileRoute("/api/public/support-chat")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      POST: async ({ request }) => {
        const ip =
          request.headers.get("cf-connecting-ip") ||
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          "unknown";
        if (rateLimited(ip)) return json({ error: "Too many messages. Please wait a minute." }, 429);

        const parsed = ChatInput.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return json({ error: "Invalid message." }, 400);

        try {
          const reply = await answerWithLocalAi(parsed.data.messages);
          if (reply === null) return json({ error: "Assistant is not configured." }, 503);
          return json({ reply });
        } catch (error) {
          console.error("public support chat error", error);
          return json({ error: "The assistant could not answer right now." }, 502);
        }
      },
    },
  },
});
