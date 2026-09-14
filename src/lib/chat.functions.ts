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
  .handler(async ({ data }): Promise<{ reply: string }> => {
    // 1. Read Supabase URL & Anon Key
    const supabaseUrl =
      process.env.SUPABASE_URL ||
      process.env.VITE_SUPABASE_URL ||
      (import.meta as any).env?.VITE_SUPABASE_URL;

    const supabaseAnonKey =
      process.env.SUPABASE_ANON_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY ||
      (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return {
        reply: `Speak to Human Agent
      };
    }

    const lastUserMessage = data.messages[data.messages.length - 1]?.content || "";

    try {
      // 2. Direct HTTP call to your Supabase Edge Function
      const cleanUrl = supabaseUrl.replace(/\/$/, "");
      const functionEndpoint = `${cleanUrl}/functions/v1/bright-service`;

      const response = await fetch(functionEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseAnonKey}`,
          apikey: supabaseAnonKey,
        },
        body: JSON.stringify({ prompt: lastUserMessage }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return {
          reply: `Supabase HTTP ${response.status} Error: ${errorText}`,
        };
      }

      const resData = await response.json();
      return {
        reply: resData.reply || "No reply field returned from Supabase.",
      };
    } catch (err: any) {
      return {
        reply: `Vercel Fetch Exception: ${err?.message || "Failed to make HTTP request"}`,
      };
    }
  });
