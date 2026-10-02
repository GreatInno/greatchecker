import { createServerFn } from "@tanstack/react-start";

import { ChatInput } from "./support-chat-schema";
import { answerSupportQuestion } from "./support-bot.server";

export const askSupportBot = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => ChatInput.parse(i))
  .handler(async ({ data }): Promise<{ reply: string }> => {
    try {
      return { reply: await answerSupportQuestion(data.messages) };
    } catch (error) {
      console.error("support bot error", error);
      throw new Error(
        "The assistant could not answer right now. Please try again, or tap 'Human agent'.",
      );
    }
  });
