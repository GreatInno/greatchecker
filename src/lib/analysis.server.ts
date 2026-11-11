import type { AnalysisResult, Confidence } from "./analysis-types";
import { splitSentences } from "./analysis-types";

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-2.5-flash";

const SYSTEM = `You are Great Media Checker, an assistant for reviewing writing patterns.
Analyse the user's document and reply with ONLY minified JSON matching:
{"aiScore":0-100,"summary":"one short paragraph",
"aiFlags":[{"sentence":"exact sentence copied verbatim from the document","confidence":"High|Medium|Low","reason":"observable language pattern, not a claim of authorship"}]}
Only include exact sentences from the document. Max 12 items. Do not claim that a person used AI. You have no web, Turnitin, publisher, or plagiarism-index search access: never invent sources, URLs, or plagiarism matches.`;

function clamp(n: unknown, fallback = 0): number {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.max(0, Math.min(100, Math.round(v)));
}

/* ---------------- Local heuristic rule engine ----------------
   This is a transparent demo review of the actual document text. It does not
   search the web or determine authorship.                                   */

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

function normalizeSentenceWhitespace(sentence: string): string {
  return sentence.replace(/\s+/g, " ").trim();
}

export function keepExactDocumentSentences(text: string, candidates: readonly string[]): string[] {
  const documentSentences = new Set(splitSentences(text).map(normalizeSentenceWhitespace));
  const included = new Set<string>();

  return candidates.filter((candidate) => {
    const normalized = normalizeSentenceWhitespace(candidate);
    if (!documentSentences.has(normalized) || included.has(normalized)) return false;
    included.add(normalized);
    return true;
  });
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

  const seen = new Set<string>();
  const aiFlags: AnalysisResult["aiFlags"] = [];
  const plagiarismMatches: AnalysisResult["plagiarismMatches"] = [];

  sentences.forEach((sentence) => {
    const lower = sentence.toLowerCase();
    const w = wordsOf(sentence);

    // ---- AI signals ----
    if (w.length >= 5) {
      const reasons: string[] = [];
      let score = 0;

      const hits = AI_PHRASES.filter((p) => lower.includes(p));
      if (hits.length) {
        score += hits.length * 2;
        reasons.push(`formulaic phrases appear (${hits.slice(0, 3).join(", ")})`);
      }
      const lexical = new Set(w).size / w.length;
      if (w.length > 18 && lexical > 0.92) {
        score += 1;
        reasons.push("long sentence with a high unique-word ratio");
      }
      const hedge = w.filter((x) => HEDGES.includes(x)).length;
      if (hedge >= 2) {
        score += 1;
        reasons.push("several qualifying words occur together");
      }
      if (uniform && Math.abs(w.length - mean) < stdev * 0.6) {
        score += 1;
        reasons.push("sentence length matches a steady document rhythm");
      }
      if (!/[;:—()"']/.test(sentence) && w.length > 22) {
        score += 1;
        reasons.push("long sentence with limited punctuation variation");
      }
      if (score >= 2) {
        const confidence: Confidence = score >= 4 ? "High" : score >= 3 ? "Medium" : "Low";
        aiFlags.push({
          sentence,
          confidence,
          reason: `${reasons.join("; ")}.`.replace(/^./, (c) => c.toUpperCase()),
        });
      }
    }

    // ---- Plagiarism signals ----
    const fingerprint = sentence.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seen.has(fingerprint)) {
      plagiarismMatches.push({
        sentence,
        source: "Repeated text within this document",
        url: "",
        similarity: 100,
      });
      return;
    }
    seen.add(fingerprint);

    const boiler = BOILERPLATE.find((b) => lower.includes(b.phrase));
    if (boiler) {
      const phraseWordCount = wordsOf(boiler.phrase).length;
      plagiarismMatches.push({
        sentence,
        source: `Common phrase reference (not a verified match): ${boiler.source}`,
        url: boiler.url,
        similarity: clamp((phraseWordCount / w.length) * 100),
      });
    }
  });

  const aiWeight = aiFlags.reduce(
    (a, f) =>
      a +
      wordsOf(f.sentence).length *
        (f.confidence === "High" ? 1 : f.confidence === "Medium" ? 0.65 : 0.35),
    0,
  );
  const aiScore = totalWords ? clamp((aiWeight / totalWords) * 100) : 0;
  const overlapWords = plagiarismMatches.reduce(
    (a, m) => a + (wordsOf(m.sentence).length * m.similarity) / 100,
    0,
  );
  const plagiarismScore = totalWords ? clamp((overlapWords / totalWords) * 100) : 0;

  const summary =
    `Local heuristic review of ${totalWords} words across ${sentences.length} sentences. ` +
    `${aiFlags.length} sentence${aiFlags.length === 1 ? " contains" : "s contain"} language-pattern signals; this is not an authorship determination. ` +
    `${plagiarismMatches.length} sentence${plagiarismMatches.length === 1 ? " has" : "s have"} exact repetition or overlap with a small local phrase list. ` +
    `No Turnitin, web, or publisher database was searched, so these results are not verified plagiarism matches.`;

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

  const rawFlags = Array.isArray(parsed["aiFlags"])
    ? (parsed["aiFlags"] as Array<Record<string, unknown>>)
    : [];
  const exactDocumentSentences = new Set(
    keepExactDocumentSentences(
      text,
      rawFlags.flatMap((flag) => (typeof flag["sentence"] === "string" ? [flag["sentence"]] : [])),
    ).map(normalizeSentenceWhitespace),
  );
  const usedSentences = new Set<string>();
  const aiFlags = rawFlags
        .filter(
          (f) => {
            if (typeof f["sentence"] !== "string") return false;
            const sentence = normalizeSentenceWhitespace(f["sentence"]);
            if (!exactDocumentSentences.has(sentence) || usedSentences.has(sentence)) return false;
            usedSentences.add(sentence);
            return true;
          },
        )
        .slice(0, 20)
        .map((f) => ({
          sentence: String(f["sentence"]),
          confidence: (["High", "Medium", "Low"].includes(String(f["confidence"]))
            ? String(f["confidence"])
            : "Medium") as Confidence,
          reason: String(f["reason"] ?? "Stylistic patterns consistent with AI generation."),
        }))
    : [];

  const localReview = heuristicAnalysis(text);

  return {
    aiScore: clamp(parsed["aiScore"]),
    plagiarismScore: localReview.plagiarismScore,
    summary:
      `${String(parsed["summary"] ?? "Language-pattern review complete.")} ` +
      `Similarity findings are local phrase references and exact in-document repeats only; no Turnitin, web, or publisher database was searched.`,
    aiFlags,
    plagiarismMatches: localReview.plagiarismMatches,
    mocked: false,
    wordCount: text.trim().split(/\s+/).filter(Boolean).length,
  };
}