import { z } from "zod";

import { SUPPORT } from "./support";

export const ChatInput = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      }),
    )
    .min(1)
    .max(40),
});

export type ChatMessages = z.infer<typeof ChatInput>["messages"];

// Public Lovable-hosted backend that answers when this deployment (e.g. Vercel)
// has no AI key of its own. Override with SUPPORT_CHAT_BACKEND_URL if needed.
const DEFAULT_BACKEND_URL = "https://greatchecker.lovable.app/api/public/support-chat";

const SYSTEM_PROMPT = `You are the Great Media Checker assistant, a friendly and knowledgeable support agent.

About the product:
- Great Media Checker is an independent document analysis platform for similarity (plagiarism) checking and AI-writing detection. It is NOT affiliated with Turnitin or any other detection service.
- Users upload PDF, Word (.docx), plain text or Markdown files, or paste text directly.
- Each check produces highlighted results in the browser plus two downloadable PDF reports: an AI Writing Report and a Similarity Report.
- Credits are separate: AI credits, plagiarism credits and combined credits. A combined check uses one combined credit.
- Plans include a Free plan (2 AI checks, 2 plagiarism checks, up to 5,000 words), individual AI plans, individual plagiarism plans, combined plans, Pay-As-You-Go checks, and Student/Private Sharing plans with shared pools.
- Institutions can request access from the Institutional Access page; an administrator approves and gets an institution dashboard.
- Documents are private to the user; institutional administrators can see usage only.
- Human support: WhatsApp ${SUPPORT.whatsappNumber}, email ${SUPPORT.email}.

How to answer:
- Answer ANY question the user asks, whether about the product or general knowledge, clearly and helpfully.
- Be concise (usually under 120 words) and use simple language. Use plain text with short paragraphs or dashes.
- Never invent prices, phone numbers, emails, download links or policies you were not given.
- If the user asks for a human, refunds, account-specific or billing-specific help, tell them to tap "Human agent" to reach the team on WhatsApp or email.`;

const EMPTY_REPLY =
  "Sorry, I could not produce an answer for that. Could you rephrase it, or tap 'Human agent'?";

/** Answers using this server's own Lovable AI key. Returns null when no key exists. */
export async function answerWithLocalAi(messages: ChatMessages): Promise<string | null> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) return null;

  const { streamText } = await import("ai");
  const { createOpenAI } = await import("@ai-sdk/openai");

  const lovable = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
  });

  const result = streamText({
    model: lovable.responses("openai/gpt-6-astra"),
    system: SYSTEM_PROMPT,
    messages,
    providerOptions: {
      openai: {
        forceReasoning: true,
        reasoningEffort: "low",
        reasoningSummary: "auto",
        store: false,
        include: ["reasoning.encrypted_content"],
      },
    },
  });

  const text = (await result.text)?.trim();
  return text && text.length > 0 ? text : EMPTY_REPLY;
}

/** Forwards the conversation to the Lovable-hosted backend. */
async function answerViaBackend(messages: ChatMessages): Promise<string> {
  const url = process.env["SUPPORT_CHAT_BACKEND_URL"] || DEFAULT_BACKEND_URL;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  const body = (await res.json().catch(() => null)) as { reply?: string; error?: string } | null;
  if (!res.ok || !body?.reply) {
    throw new Error(body?.error || `Support backend responded with ${res.status}`);
  }
  return body.reply;
}

export async function answerSupportQuestion(messages: ChatMessages): Promise<string> {
  const local = await answerWithLocalAi(messages);
  if (local !== null) return local;
  return answerViaBackend(messages);
}
