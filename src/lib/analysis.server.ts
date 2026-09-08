import type { AnalysisResult, Confidence } from "./analysis-types";
import { splitSentences } from "./analysis-types";

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-2.5-flash";

const SYSTEM = `You are Great Media Checker, an expert AI-content and plagiarism analyst.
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

/* ---------------- Local heuristic rule engine ----------------
   Used when no third-party detection API key is configured. It evaluates the
   ACTUAL sentences of the uploaded document — never static demo text.        */

const AI_PHRASES = [
  "in conclusion","furthermore","moreover","additionally","in today's","it is important to note",
  "plays a crucial role","plays a vital role","delve into","a wide range of","in the realm of",
  "as a result","overall","in summary","it is worth noting","significantly","ultimately",
  "on the other hand","this article","landscape of","harness the power","seamless","robust",
  "cutting-edge","leveraging","foster","underscores","paradigm","holistic","comprehensive",
];

const HEDGES = ["can","may","often","generally","typically","various","numerous","several"];

const BOILERPLATE = [
  { phrase: "lorem ipsum", source: "Lorem Ipsum boilerplate", url: "https://www.lipsum.com/" },
  { phrase: "all rights reserved", source: "Standard copyright notice", url: "https://en.wikipedia.org/wiki/All_rights_reserved" },
  { phrase: "terms and conditions", source: "Common legal boilerplate", url: "https://en.wikipedia.org/wiki/Terms_of_service" },
  { phrase: "artificial intelligence is the simulation of human intelligence", source: "Wikipedia — Artificial intelligence", url: "https://en.wikipedia.org/wiki/Artificial_intelligence" },
  { phrase: "machine learning is a subset of artificial intelligence", source: "Wikipedia — Machine learning", url: "https://en.wikipedia.org/wiki/Machine_learning" },
  { phrase: "climate change refers to long-term shifts", source: "United Nations — What is climate change", url: "https://www.un.org/en/climatechange/what-is-climate-change" },
  { phrase: "the mitochondria is the powerhouse of the cell", source: "Widely quoted textbook phrasing", url: "https://en.wikipedia.org/wiki/Mitochondrion" },
  { phrase: "four score and seven years ago", source: "Gettysburg Address", url: "https://en.wikipedia.org/wiki/Gettysburg_Address" },
];

function wordsOf(s: string): string[] {
  return s.toLowerCase().match(/[a-z']+/g) ?? [];
}

export function heuristicAnalysis(text: string): AnalysisResult {
  const sentences = splitSentences(text);
  const totalWords = text.trim().split(/\s+/).filter(Boolean).length;

  const lengths = sentences.map((s) => wordsOf(s).length);
  const mean = lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
  const variance = lengths.length
    ? lengths.reduce((a, b) => a + (b - mean) ** 2, 0) / lengths.length
    : 0;
  const stdev = Math.sqrt(variance);
  const uniform = lengths.length > 3 && mean > 8 && stdev < mean * 0.28;

  const seen = new Map<string, number>();
  const aiFlags: AnalysisResult["aiFlags"] = [];
  const plagiarismMatches: AnalysisResult["plagiarismMatches"] = [];

  sentences.forEach((sentence) => {
    const lower = sentence.toLowerCase();
    const w = wordsOf(sentence);
    if (w.length < 5) return;

    // ---- AI signals ----
    const reasons: string[] = [];
    let score = 0;

    const hits = AI_PHRASES.filter((p) => lower.includes(p));
    if (hits.length) {
      score += hits.length * 2;
      reasons.push(`formulaic AI phrasing (“${hits.slice(0, 3).join("”, “")}”)`);
    }
    const lexical = new Set(w).size / w.length;
    if (w.length > 18 && lexical > 0.92) {
      score += 1;
      reasons.push("long sentence with unusually even, non-repetitive word choice");
    }
    const hedge = w.filter((x) => HEDGES.includes(x)).length;
    if (hedge >= 2) {
      score += 1;
      reasons.push("multiple hedging qualifiers typical of model output");
    }
    if (uniform && Math.abs(w.length - mean) < stdev * 0.6) {
      score += 1;
      reasons.push("low burstiness — sentence length matches the document's uniform rhythm");
    }
    if (!/[;:—()"']/.test(sentence) && w.length > 22) {
      score += 1;
      reasons.push("long clause with no varied punctuation (low perplexity signal)");
    }
    if (score >= 2) {
      const confidence: Confidence = score >= 4 ? "High" : score >= 3 ? "Medium" : "Low";
      aiFlags.push({
        sentence,
        confidence,
        reason: `${reasons.join("; ")}.`.replace(/^./, (c) => c.toUpperCase()),
      });
    }

    // ---- Plagiarism signals ----
    const boiler = BOILERPLATE.find((b) => lower.includes(b.phrase));
    if (boiler) {
      plagiarismMatches.push({
        sentence,
        source: boiler.source,
        url: boiler.url,
        similarity: clamp(78 + Math.min(20, boiler.phrase.length / 4), 80),
      });
      return;
    }
    const fingerprint = w.slice(0, 12).join(" ");
    const prev = seen.get(fingerprint);
    if (prev !== undefined && w.length >= 8) {
      plagiarismMatches.push({
        sentence,
        source: "Internal repetition (duplicated passage in this document)",
        url: "",
        similarity: 100,
      });
    } else {
      seen.set(fingerprint, 1);
    }
  });

  const aiWeight = aiFlags.reduce(
    (a, f) => a + (f.confidence === "High" ? 1 : f.confidence === "Medium" ? 0.65 : 0.35),
    0,
  );
  const aiScore = sentences.length ? clamp((aiWeight / sentences.length) * 100) : 0;
  const plagWords = plagiarismMatches.reduce((a, m) => a + wordsOf(m.sentence).length, 0);
  const plagiarismScore = totalWords ? clamp((plagWords / totalWords) * 100) : 0;

  const summary =
    `Local heuristic analysis of ${totalWords} words across ${sentences.length} sentences ` +
    `(average ${mean.toFixed(1)} words per sentence, ${uniform ? "low" : "healthy"} length variation). ` +
    `${aiFlags.length} sentence${aiFlags.length === 1 ? "" : "s"} showed AI-style patterns and ` +
    `${plagiarismMatches.length} matched known boilerplate or repeated passages. ` +
    `No third-party detection API key is configured, so scores come from on-device linguistic rules applied to your text.`;

  return {
    aiScore,
    plagiarismScore,
    summary,
    aiFlags: aiFlags.slice(0, 40),
    plagiarismMatches: plagiarismMatches.slice(0, 40),
    mocked: true,
    wordCount: totalWords,
  };
}

export async function analyzeWithAi(text: string): Promise<AnalysisResult> {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) return heuristicAnalysis(text);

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
  if (!match) return heuristicAnalysis(text);

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(match[0]) as Record<string, unknown>;
  } catch {
    return heuristicAnalysis(text);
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