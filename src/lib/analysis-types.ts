export type Confidence = "High" | "Medium" | "Low";

export interface AiFlag {
  sentence: string;
  confidence: Confidence;
  reason: string;
}

export interface PlagiarismMatch {
  sentence: string;
  source: string;
  url: string;
  similarity: number;
}

export interface AnalysisResult {
  aiScore: number;
  plagiarismScore: number;
  summary: string;
  aiFlags: AiFlag[];
  plagiarismMatches: PlagiarismMatch[];
  mocked: boolean;
  wordCount: number;
}

export interface ScanRecord extends AnalysisResult {
  id: string;
  title: string;
  createdAt: string;
  text: string;
}

export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}