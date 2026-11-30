import type { ChatMessages } from "./support-chat-schema";
import { SUPPORT, mailtoLink, whatsappLink } from "./support";

export { ChatInput } from "./support-chat-schema";

const FAQ: Array<{ match: RegExp; answer: string }> = [
  {
    match: /similarity|plagiarism|copied|source|match/i,
    answer:
      "The current Similarity review can identify repeated passages inside the same uploaded document. It does not search the internet, Turnitin, journals, or institutional repositories, so it cannot provide verified external source matches yet. External-source matching will require a licensed or otherwise authorised searchable document database.",
  },
  {
    match: /ai|artificial intelligence|detector|generated|chatgpt|human written/i,
    answer:
      "The AI-writing review currently checks writing-style patterns and highlights sentences for human review. These signals can produce false positives and false negatives; they are not proof that AI was used and should not be used alone to judge a student or writer.",
  },
  {
    match: /pdf|docx|word|upload|file|format/i,
    answer:
      "You can upload PDF, Word (.docx), plain-text (.txt), and Markdown (.md) documents, or paste text into the checker. If a file cannot be read, try exporting it as a text-based PDF or DOCX and upload it again.",
  },
  {
    match: /report|download|highlight|colour|color|result/i,
    answer:
      "After a check, review the highlighted passages and select a highlighted sentence to see why it was flagged. You can also download the AI-writing report or similarity report as a PDF. Local findings are clearly labelled and are not verified external matches.",
  },
  {
    match: /credit|plan|price|payment|subscription|free|pay/i,
    answer:
      "Your available checks and word limits depend on the plan shown in your account dashboard. Open Dashboard to review your remaining credits and plan. Online self-service payment is not currently enabled; contact our team if you need help with a plan.",
  },
  {
    match: /account|sign in|login|password|register|signup/i,
    answer:
      "You can create an account or sign in from the Login page. Your dashboard keeps your saved documents, reports, usage, and account settings together. If you cannot access your account, contact our support team.",
  },
  {
    match: /privacy|secure|stored|delete|data/i,
    answer:
      "Your documents and saved reports are associated with your account. Please avoid uploading documents unless you have permission to process them. You can manage saved documents and account settings from your dashboard.",
  },
];

function answerFor(message: string): string {
  const clean = message.trim();
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/i.test(clean)) {
    return "Hello! Welcome to Great Media Checker. I can help with document uploads, similarity reviews, AI-writing indicators, reports, credits, and account questions. What would you like help with?";
  }
  const item = FAQ.find((entry) => entry.match.test(clean));
  if (item) return item.answer;
  return "I can help with uploading documents, supported file types, similarity reviews, AI-writing indicators, highlighted passages, PDF reports, credits, plans, and account access. Could you tell me which of these you need help with? For a person, use the Human agent option.";
}

export async function answerSupportQuestion(messages: ChatMessages): Promise<string> {
  const latest = [...messages].reverse().find((message) => message.role === "user");
  if (!latest) return "Please send a question and I will do my best to help.";
  const answer = answerFor(latest.content);
  return `${answer}\n\nNeed a person? WhatsApp: ${SUPPORT.whatsappNumber} · Email: ${SUPPORT.email}`;
}
