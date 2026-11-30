import type { AnalysisResult, Confidence } from "./analysis-types";
import { splitSentences } from "./analysis-types";

function clamp(n: unknown, fallback = 0): number {
  const v = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.max(0, Math.min(100, Math.round(v)));
}

/**
 * Local document review only.
 *
 * This engine does not query the web, publisher collections, institutional
 * repositories, or a commercial plagiarism/AI-detection service. Its results
 * are review signals, not verified plagiarism matches or proof of AI authorship.
 */
const AI_PHRASES = [
  "in conclusion", "furthermore", "moreover", "additionally", "in today's",
  "it is important to note", "plays a crucial role", "plays a vital role",
  "delve into", "a wide range of", "in the realm of", "as a result",
  "overall", "in summary", "it is worth noting", "significantly",
  "ultimately", "on the other hand", "this article", "landscape of",
  "harness the power", "seamless", "robust", "cutting-edge", "leveraging",
  "foster", "underscores", "paradigm", "holistic", "comprehensive",
];

const HEDGES = ["can", "may", "often", "generally", "typically", "various", "numerous", "several"];

function wordsOf(s: string): string[] {
  return s.toLowerCase().match(/[a-z']+/g) ?? [];
}

function normalizeSentence(sentence: string): string {
  return sentence.replace(/\s+/g, " ").trim();
}

export function keepExactDocumentSentences(text: string, candidates: readonly string[]): string[] {
  const documentSentences = new Set(splitSentences(text).map(normalizeSentence));
  const included = new Set<string>();

  return candidates.filter((candidate) => {
    const normalized = normalizeSentence(candidate);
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

  const seen = new Map<string, number>();
  const aiFlags: AnalysisResult["aiFlags"] = [];
  const plagiarismMatches: AnalysisResult["plagiarismMatches"] = [];

  sentences.forEach((sentence, sentenceIndex) => {
    const lower = sentence.toLowerCase();
    const words = wordsOf(sentence);

    if (words.length >= 5) {
      const reasons: string[] = [];
      let score = 0;
      const hits = AI_PHRASES.filter((phrase) => lower.includes(phrase));
      if (hits.length) {
        score += hits.length * 2;
        reasons.push(`formulaic phrases appear (${hits.slice(0, 3).join(", ")})`);
      }
      const lexical = new Set(words).size / words.length;
      if (words.length > 18 && lexical > 0.92) {
        score += 1;
        reasons.push("long sentence with a high unique-word ratio");
      }
      const hedgeCount = words.filter((word) => HEDGES.includes(word)).length;
      if (hedgeCount >= 2) {
        score += 1;
        reasons.push("several qualifying words occur together");
      }
      if (uniform && Math.abs(words.length - mean) < stdev * 0.6) {
        score += 1;
        reasons.push("sentence length matches a steady document rhythm");
      }
      if (!/[;:—()"'']/.test(sentence) && words.length > 22) {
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

    // Only repeated passages inside this uploaded document are reported here.
    // No external source is fabricated or implied.
    const fingerprint = lower.replace(/[^a-z0-9]+/g, " ").trim();
    if (fingerprint && seen.has(fingerprint)) {
      plagiarismMatches.push({
        sentence,
        source: `Repeated within this document · first occurrence at sentence ${seen.get(fingerprint)}`,
        url: "",
        similarity: 100,
      });
    } else if (fingerprint) {
      seen.set(fingerprint, sentenceIndex + 1);
    }
  });

  const aiWeight = aiFlags.reduce(
    (sum, flag) =>
      sum +
      wordsOf(flag.sentence).length *
        (flag.confidence === "High" ? 1 : flag.confidence === "Medium" ? 0.65 : 0.35),
    0,
  );
  const aiScore = totalWords ? clamp((aiWeight / totalWords) * 100) : 0;
  const overlapWords = plagiarismMatches.reduce(
    (sum, match) => sum + wordsOf(match.sentence).length,
    0,
  );
  const plagiarismScore = totalWords ? clamp((overlapWords / totalWords) * 100) : 0;

  const summary =
    `Local review of ${totalWords} words across ${sentences.length} sentences. ` +
    `${aiFlags.length} sentence(s) contain language-pattern signals; these do not establish authorship. ` +
    `${plagiarismMatches.length} repeated sentence(s) were found within this document. ` +
    "No external websites, academic repositories, publisher collections, or commercial databases were searched.";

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

/**
 * Keep the existing server API stable while operating independently of
 * or an unconfigured third-party AI provider.
 */
export async function analyzeWithAi(text: string): Promise<AnalysisResult> {
  return heuristicAnalysis(text);
}
