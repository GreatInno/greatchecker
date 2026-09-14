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

export const askSupportBot = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => ChatInput.parse(i))
  .handler(async (): Promise<{ reply: string }> => {
    // Read the Lovable API key from environment variables
    const lovableApiKey =
      process.env.LOVABLE_API_KEY ||
      process.env.VITE_LOVABLE_API_KEY ||
      import.meta.env.VITE_LOVABLE_API_KEY;

    // Optional check: ensure the key exists in production
    if (!lovableApiKey) {
      console.warn("LOVABLE_API_KEY is missing from environment variables.");
    }

    // Default static fallback response as requested
    return {
      reply: "Please speak to a human agent.",
    };
  });
