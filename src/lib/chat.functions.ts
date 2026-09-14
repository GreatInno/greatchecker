import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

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
  .handler(async ({ data }): Promise<{ reply: string }> => {
    // 1. Get Supabase URL & Anon Key from Environment Variables
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Missing Supabase credentials in environment variables.");
      return {
        reply: "The assistant is not available right now. Please tap 'Talk to a human agent' and we will help you directly.",
      };
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // 2. Get the latest user message
    const lastUserMessage = data.messages[data.messages.length - 1]?.content || "";

    try {
      // 3. Call your Supabase Edge Function ('bright-service')
      const { data: edgeData, error } = await supabase.functions.invoke("bright-service", {
        body: { prompt: lastUserMessage },
      });

      if (error) {
        console.error("Supabase Edge Function Error:", error);
        throw new Error(error.message);
      }

      const replyText = edgeData?.reply?.trim();

      return {
        reply:
          replyText && replyText.length > 0
            ? replyText
            : "Sorry, I could not produce an answer for that. Could you rephrase it, or tap 'Talk to a human agent'?",
      };
    } catch (error) {
      console.error("Support bot error:", error);
      return {
        reply: "The assistant could not answer right now. Please try again, or talk to a human agent.",
      };
    }
  });
