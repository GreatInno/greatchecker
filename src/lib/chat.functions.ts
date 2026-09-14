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
    // Read from Vercel environment variables
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("DEBUG ERROR: Supabase URL or ANON KEY is missing in process.env!");
      return {
        reply: "Error: Missing Supabase credentials in Vercel environment variables.",
      };
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const lastUserMessage = data.messages[data.messages.length - 1]?.content || "";

    try {
      const { data: edgeData, error } = await supabase.functions.invoke("bright-service", {
        body: { prompt: lastUserMessage },
      });

      if (error) {
        console.error("DEBUG ERROR: Supabase invoke error:", error);
        return {
          reply: `Supabase Error: ${error.message || "Failed to reach function"}`,
        };
      }

      const replyText = edgeData?.reply?.trim();

      return {
        reply:
          replyText && replyText.length > 0
            ? replyText
            : "No reply returned from Edge Function.",
      };
    } catch (err: any) {
      console.error("DEBUG ERROR: Catch block hit:", err);
      return {
        reply: `Server Function Exception: ${err?.message || "Unknown error"}`,
      };
    }
  });
