import type { ChatMessages } from "./support-chat-schema";

export { ChatInput } from "./support-chat-schema";

/**
 * No third-party AI service is configured for the support assistant yet.
 * Keep the server function available and direct users to the existing human
 * support channels rather than sending conversations to a hosted service.
 */
export async function answerSupportQuestion(_messages: ChatMessages): Promise<string> {
  return "The automated assistant is temporarily unavailable. Please tap 'Human agent' to contact the Great Media Checker support team on WhatsApp or email.";
}
