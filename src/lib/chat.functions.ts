import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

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

const SYSTEM_PROMPT = `You are the Great Media Checker assistant...`;

export const askSupportBot = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => ChatInput.parse(i))
  .handler(async ({ data }): Promise<{ reply: string }> => {
    // Read key from environment variables on Vercel
    const apiKey =
      process.env.LOVABLE_API_KEY ||
      process.env.VITE_LOVABLE_API_KEY ||
      import.meta.env.VITE_LOVABLE_API_KEY;

    if (!apiKey) {
      console.error("LOVABLE_API_KEY is missing from environment variables.");
      return {
        reply: "The assistant is not available right now. Please tap 'Talk to a human agent' and we will help you directly.",
      };
    }

    const lovable = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: apiKey,
      headers: {
        "Lovable-API-Key": apiKey,
      },
    });

    try {
      const { text } = await generateText({
        model: lovable("google/gemini-2.5-flash"), // or "openai/gpt-4o-mini"
        system: SYSTEM_PROMPT,
        messages: data.messages,
      });

      return { reply: text };
    } catch (error: any) {
      console.error("Lovable AI Gateway Error:", error);
      return {
        reply: "The assistant could not answer right now. Please try again, or talk to a human agent.",
      };
    }
  });
