import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const ChatInput = z.object({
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

const SYSTEM_PROMPT = `You are the Great Media Checker assistant, a friendly and knowledgeable support agent.

About the product:
- Great Media Checker is an independent document analysis platform for similarity (plagiarism) checking and AI-writing detection. It is NOT affiliated with Turnitin or any other detection service.
- Users upload PDF, Word (.docx), plain text or Markdown files, or paste text directly.
- Each check produces highlighted results in the browser plus two downloadable PDF reports: an AI Writing Report and a Similarity Report.
- Credits are separate: AI credits, plagiarism credits and combined credits. A combined check uses one combined credit.
- Plans include a Free plan, individual AI plans, individual plagiarism plans, combined plans, Pay-As-You-Go checks, and Student/Private Sharing plans with shared pools.
- Institutions can request access from the Institutional Access page; an administrator approves and gets an institution dashboard.
- Documents are private to the user; institutional administrators can see usage only.

How to answer:
- Answer ANY question the user asks, whether about the product or general knowledge, clearly and helpfully.
- Be concise (usually under 120 words) and use simple language. Use markdown-free plain text with short paragraphs or dashes.
- Never invent prices, phone numbers, emails, download links or policies you were not given.
- If the user asks for a human, refunds, account-specific or billing-specific help, tell them to tap "Talk to a human agent" to reach the team on WhatsApp or email.`;

export const askSupportBot = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => ChatInput.parse(i))
  .handler(async ({ data }): Promise<{ reply: string }> => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) {
      return {
        reply:
          "The assistant is not available right now. Please tap 'Talk to a human agent' and we will help you directly.",
      };
    }

    const { streamText } = await import("ai");
    const { createOpenAI } = await import("@ai-sdk/openai");

    const lovable = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey,
      headers: {
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "vercel-ai-sdk",
      },
    });

    try {
      const result = streamText({
        model: lovable.responses("openai/gpt-6-astra"),
        system: SYSTEM_PROMPT,
        messages: data.messages,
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
      return {
        reply:
          text && text.length > 0
            ? text
            : "Sorry, I could not produce an answer for that. Could you rephrase it, or tap 'Talk to a human agent'?",
      };
    } catch (error) {
      console.error("support bot error", error);
      throw new Error(
        "The assistant could not answer right now. Please try again, or talk to a human agent.",
      );
    }
  });
