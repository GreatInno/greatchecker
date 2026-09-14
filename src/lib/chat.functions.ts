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
    // Check both process.env and import.meta.env
    const supabaseUrl =
      process.env.SUPABASE_URL ||
      process.env.VITE_SUPABASE_URL ||
      (import.meta as any).env?.VITE_SUPABASE_URL;

    const supabaseAnonKey =
      process.env.SUPABASE_ANON_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY ||
      (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      console.error("Missing Supabase credentials in environment.");
      return {
        reply: "Error: Speak to Human Agent.",
      };
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const lastUserMessage = data.messages[data.messages.length - 1]?.content || "";

    try {
      const { data: edgeData, error } = await supabase.functions.invoke("bright-service", {
        body: { prompt: lastUserMessage },
      });

      if (error) {
        console.error("Supabase invoke error:", error);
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
      console.error("Catch block error:", err);
      return {
        reply: `Server Exception: ${err?.message || "Unknown error"}`,
      };
    }
  });
