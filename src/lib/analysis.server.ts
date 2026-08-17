import type { AnalysisResult, Confidence } from "./analysis-types";
import { splitSentences } from "./analysis-types";

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-2.5-flash";

const SYSTEM = `You are GREAT Checker, an expert AI-content and plagiarism analyst.
Analyse the user's document and reply with ONLY minified JSON matching:
{"aiScore":0-100,"plagiarismScore":0-100,"summary":"one short paragraph",
"aiFlags":[{"sentence":"exact sentence copied verbatim from the document","confidence":"High|Medium|Low","reason":"short reason"}],
"plagiarismMatches":[{"sentence":"exact sentence copied verbatim from the document","source":"publication or site name","url":"https://...","similarity":0-100}]}
Only include sentences that literally appear in the document. Max 12 items per list.
Plagiarism matches must reference plausible, widely known public sources for common/boilerplate phrasing; if nothing looks copied, return an empty list and a low score.`;

function clamp(n: unknown, fallback = 0): number {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.max(0, Math.min(100, Math.round(v)));
}

export function mockAnalysis(text: string): AnalysisResult {
  const sentences = splitSentences(text);
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const confidences: Confidence[] = ["High", "Medium", "Low"];
  const aiFlags = sentences
    .filter((_, i) => i % 3 === 0)
    .slice(0, 8)
    .map((sentence, i) => ({
      sentence,
      confidence: confidences[i % 3] as Confidence,
      reason: "Low perplexity and uniform sentence rhythm typical of language models.",
    }));
  const sources = [
    { source: "Wikipedia", url: "https://en.wikipedia.org/wiki/Artificial_intelligence" },
    { source: "Medium", url: "https://medium.com/@writer/content-strategy-guide" },
    { source: "ScienceDirect", url: "https://www.sciencedirect.com/science/article/pii/S0000000000" },
  ];
  const plagiarismMatches = sentences
    .filter((_, i) => i % 5 === 2)
    .slice(0, 5)
    .map((sentence, i) => ({
      sentence,
      source: sources[i % sources.length]!.source,
      url: sources[i % sources.length]!.url,
      similarity: 62 + ((i * 9) % 33),
    }));
  const aiScore = sentences.length ? clamp((aiFlags.length / sentences.length) * 100) : 0;
  const plagiarismScore = sentences.length
    ? clamp((plagiarismMatches.length / sentences.length) * 100)
    : 0;
  return {
    aiScore,
    plagiarismScore,
    summary:
      "Demo analysis generated locally. Connect a detection provider or Lovable AI to get live results.",
    aiFlags,
    plagiarismMatches,
    mocked: true,
    wordCount: words,
  };
}

export async function analyzeWithAi(text: string): Promise<AnalysisResult> {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) return mockAnalysis(text);

  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: text.slice(0, 40000) },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`AI provider request failed [${res.status}]: ${body.slice(0, 500)}`);
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const raw = json.choices?.[0]?.message?.content ?? "";
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return mockAnalysis(text);

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(match[0]) as Record<string, unknown>;
  } catch {
    return mockAnalysis(text);
  }

  const aiFlags = Array.isArray(parsed["aiFlags"])
    ? (parsed["aiFlags"] as Array<Record<string, unknown>>)
        .filter((f) => typeof f["sentence"] === "string")
        .slice(0, 20)
        .map((f) => ({
          sentence: String(f["sentence"]),
          confidence: (["High", "Medium", "Low"].includes(String(f["confidence"]))
            ? String(f["confidence"])
            : "Medium") as Confidence,
          reason: String(f["reason"] ?? "Stylistic patterns consistent with AI generation."),
        }))
    : [];

  const plagiarismMatches = Array.isArray(parsed["plagiarismMatches"])
    ? (parsed["plagiarismMatches"] as Array<Record<string, unknown>>)
        .filter((m) => typeof m["sentence"] === "string")
        .slice(0, 20)
        .map((m) => ({
          sentence: String(m["sentence"]),
          source: String(m["source"] ?? "Web source"),
          url: String(m["url"] ?? ""),
          similarity: clamp(m["similarity"], 70),
        }))
    : [];

  return {
    aiScore: clamp(parsed["aiScore"]),
    plagiarismScore: clamp(parsed["plagiarismScore"]),
    summary: String(parsed["summary"] ?? ""),
    aiFlags,
    plagiarismMatches,
    mocked: false,
    wordCount: text.trim().split(/\s+/).filter(Boolean).length,
  };
}