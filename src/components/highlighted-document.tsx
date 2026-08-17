import { useMemo } from "react";

import type { AnalysisResult } from "@/lib/analysis-types";

type Mode = "both" | "ai" | "plag";

interface Segment {
  text: string;
  kind: "plain" | "ai" | "plag";
  title?: string;
}

function normalize(s: string) {
  return s.replace(/\s+/g, " ").trim().toLowerCase();
}

export function HighlightedDocument({ text, result, mode }: { text: string; result: AnalysisResult; mode: Mode }) {
  const segments = useMemo<Segment[]>(() => {
    const marks: Array<{ start: number; end: number; kind: "ai" | "plag"; title: string }> = [];
    const haystack = text.toLowerCase();

    const push = (sentence: string, kind: "ai" | "plag", title: string) => {
      const needle = normalize(sentence);
      if (needle.length < 12) return;
      const idx = haystack.indexOf(needle);
      if (idx === -1) return;
      marks.push({ start: idx, end: idx + needle.length, kind, title });
    };

    if (mode !== "plag") {
      result.aiFlags.forEach((f) => push(f.sentence, "ai", `AI · ${f.confidence} confidence`));
    }
    if (mode !== "ai") {
      result.plagiarismMatches.forEach((m) =>
        push(m.sentence, "plag", `Plagiarism · ${m.similarity}% match with ${m.source}`),
      );
    }

    marks.sort((a, b) => a.start - b.start);
    const out: Segment[] = [];
    let cursor = 0;
    for (const mark of marks) {
      if (mark.start < cursor) continue;
      if (mark.start > cursor) out.push({ text: text.slice(cursor, mark.start), kind: "plain" });
      out.push({ text: text.slice(mark.start, mark.end), kind: mark.kind, title: mark.title });
      cursor = mark.end;
    }
    if (cursor < text.length) out.push({ text: text.slice(cursor), kind: "plain" });
    return out;
  }, [text, result, mode]);

  return (
    <div className="max-h-[520px] overflow-y-auto text-sm leading-7 whitespace-pre-wrap">
      {segments.map((seg, i) =>
        seg.kind === "plain" ? (
          <span key={i}>{seg.text}</span>
        ) : (
          <mark
            key={i}
            title={seg.title}
            className={seg.kind === "ai" ? "mark-ai text-foreground" : "mark-plag text-foreground"}
          >
            {seg.text}
          </mark>
        ),
      )}
    </div>
  );
}