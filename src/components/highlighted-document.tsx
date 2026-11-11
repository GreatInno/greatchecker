import { useMemo } from "react";

import type { AiFlag, AnalysisResult, PlagiarismMatch } from "@/lib/analysis-types";

type Mode = "both" | "ai" | "plag";

export type FlagDetail =
  | { kind: "ai"; flag: AiFlag }
  | { kind: "plag"; match: PlagiarismMatch };

interface Segment {
  text: string;
  kind: "plain" | "ai" | "plag";
  title?: string;
  detail?: FlagDetail;
  id?: string;
}

function normalize(s: string) {
  return s.replace(/\s+/g, " ").trim().toLowerCase();
}

export function HighlightedDocument({
  text,
  result,
  mode,
  activeId,
  onSelect,
}: {
  text: string;
  result: AnalysisResult;
  mode: Mode;
  activeId?: string | null | undefined;
  onSelect?: ((detail: FlagDetail, id: string) => void) | undefined;
}) {
  const segments = useMemo<Segment[]>(() => {
    const marks: Array<{
      start: number;
      end: number;
      kind: "ai" | "plag";
      title: string;
      detail: FlagDetail;
      id: string;
    }> = [];
    const haystack = text.toLowerCase();

    const push = (
      sentence: string,
      kind: "ai" | "plag",
      title: string,
      detail: FlagDetail,
      id: string,
    ) => {
      const needle = normalize(sentence);
      if (needle.length < 12) return;
      const idx = haystack.indexOf(needle);
      if (idx === -1) return;
      marks.push({ start: idx, end: idx + needle.length, kind, title, detail, id });
    };

    if (mode !== "plag") {
      result.aiFlags.forEach((f, i) =>
        push(f.sentence, "ai", `AI · ${f.confidence} confidence`, { kind: "ai", flag: f }, `ai-${i}`),
      );
    }
    if (mode !== "ai") {
      result.plagiarismMatches.forEach((m, i) =>
        push(
          m.sentence,
          "plag",
          `Similarity indication · ${m.similarity}% estimated overlap · ${m.source}`,
          { kind: "plag", match: m },
          `plag-${i}`,
        ),
      );
    }

    marks.sort((a, b) => a.start - b.start);
    const out: Segment[] = [];
    let cursor = 0;
    for (const mark of marks) {
      if (mark.start < cursor) continue;
      if (mark.start > cursor) out.push({ text: text.slice(cursor, mark.start), kind: "plain" });
      out.push({
        text: text.slice(mark.start, mark.end),
        kind: mark.kind,
        title: mark.title,
        detail: mark.detail,
        id: mark.id,
      });
      cursor = mark.end;
    }
    if (cursor < text.length) out.push({ text: text.slice(cursor), kind: "plain" });
    return out;
  }, [text, result, mode]);

  return (
    <div className="bg-card/40 max-h-[600px] overflow-y-auto rounded-xl p-6 font-serif text-[15px] leading-8 whitespace-pre-wrap">
      {segments.map((seg, i) =>
        seg.kind === "plain" ? (
          <span key={i}>{seg.text}</span>
        ) : (
          <mark
            key={i}
            title={seg.title}
            role="button"
            tabIndex={0}
            onMouseEnter={() => seg.detail && onSelect?.(seg.detail, seg.id!)}
            onFocus={() => seg.detail && onSelect?.(seg.detail, seg.id!)}
            onClick={() => seg.detail && onSelect?.(seg.detail, seg.id!)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && seg.detail) onSelect?.(seg.detail, seg.id!);
            }}
            className={`${seg.kind === "ai" ? "mark-ai" : "mark-plag"} text-foreground cursor-pointer transition-shadow ${
              activeId === seg.id ? "ring-primary/70 ring-2" : ""
            }`}
          >
            {seg.text}
          </mark>
        ),
      )}
    </div>
  );
}