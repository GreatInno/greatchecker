import { jsPDF } from "jspdf";

import type { AnalysisResult } from "./analysis-types";

export async function exportReport(result: AnalysisResult, title: string) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  let y = margin;

  const line = (text: string, size = 11, bold = false, gap = 16) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, width) as string[];
    for (const l of lines) {
      if (y > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(l, margin, y);
      y += gap;
    }
  };

  line("GREAT Checker — Analysis Report", 20, true, 26);
  line(`Document: ${title}`, 11);
  line(`Generated: ${new Date().toLocaleString()}`, 11);
  line(`Words analysed: ${result.wordCount}`, 11);
  y += 8;
  line(`AI Detection Score: ${result.aiScore}%`, 14, true, 20);
  line(`Plagiarism Score: ${result.plagiarismScore}%`, 14, true, 24);
  if (result.summary) line(result.summary, 11);
  y += 8;

  line(`Flagged AI sentences (${result.aiFlags.length})`, 13, true, 20);
  result.aiFlags.forEach((f, i) => {
    line(`${i + 1}. [${f.confidence}] ${f.sentence}`, 10);
    line(`   ${f.reason}`, 9);
  });
  y += 8;

  line(`Plagiarism matches (${result.plagiarismMatches.length})`, 13, true, 20);
  result.plagiarismMatches.forEach((m, i) => {
    line(`${i + 1}. ${m.similarity}% — ${m.source}`, 10);
    line(`   ${m.sentence}`, 9);
    if (m.url) line(`   ${m.url}`, 9);
  });

  if (result.mocked) {
    y += 12;
    line("Note: generated with demo data (no detection provider configured).", 9);
  }

  doc.save(`great-checker-${title.replace(/\W+/g, "-").toLowerCase() || "report"}.pdf`);
}