import { jsPDF } from "jspdf";

import type { AnalysisResult } from "./analysis-types";

const INK: [number, number, number] = [32, 30, 28];
const MUTED: [number, number, number] = [110, 105, 100];
const BRAND: [number, number, number] = [214, 122, 40];
const AI: [number, number, number] = [104, 90, 214];
const PLAG: [number, number, number] = [200, 70, 40];

export async function exportReport(result: AnalysisResult, title: string) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  const margin = 48;
  const width = pw - margin * 2;
  let y = 0;

  const ensure = (needed: number) => {
    if (y + needed > ph - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const text = (
    value: string,
    opts: { size?: number; bold?: boolean; color?: [number, number, number]; gap?: number; indent?: number } = {},
  ) => {
    const { size = 10.5, bold = false, color = INK, gap = 15, indent = 0 } = opts;
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(value, width - indent) as string[];
    for (const l of lines) {
      ensure(gap);
      doc.text(l, margin + indent, y + gap - 4);
      y += gap;
    }
  };

  const sectionTitle = (label: string) => {
    y += 14;
    ensure(34);
    doc.setFillColor(...BRAND);
    doc.rect(margin, y + 2, 4, 16, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...INK);
    doc.text(label, margin + 12, y + 15);
    y += 26;
    doc.setDrawColor(225, 220, 214);
    doc.line(margin, y, pw - margin, y);
    y += 10;
  };

  // ---- Header banner ----
  doc.setFillColor(28, 26, 24);
  doc.rect(0, 0, pw, 110, "F");
  doc.setFillColor(...BRAND);
  doc.rect(0, 108, pw, 4, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("GREAT Checker — Analysis Report", margin, 48);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(215, 210, 205);
  doc.text(`Document: ${title}`, margin, 70);
  doc.text(
    `Date: ${new Date().toLocaleString()}    ·    Word count: ${result.wordCount}`,
    margin,
    88,
  );
  y = 140;

  // ---- Metric boxes ----
  const boxW = (width - 16) / 2;
  const boxH = 92;
  const metric = (x: number, label: string, value: number, color: [number, number, number]) => {
    doc.setFillColor(250, 247, 244);
    doc.setDrawColor(228, 222, 216);
    doc.roundedRect(x, y, boxW, boxH, 8, 8, "FD");
    doc.setFillColor(...color);
    doc.roundedRect(x, y, boxW, 5, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(34);
    doc.setTextColor(...color);
    doc.text(`${value}%`, x + 18, y + 55);
    doc.setFontSize(10);
    doc.setTextColor(...MUTED);
    doc.setFont("helvetica", "normal");
    doc.text(label, x + 18, y + 76);
    const verdict = value >= 70 ? "High risk" : value >= 35 ? "Moderate" : "Low risk";
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...INK);
    doc.text(verdict, x + boxW - 18 - doc.getTextWidth(verdict), y + 76);
  };
  metric(margin, "AI Detection Score", result.aiScore, AI);
  metric(margin + boxW + 16, "Plagiarism Score", result.plagiarismScore, PLAG);
  y += boxH + 6;

  // ---- Executive summary ----
  sectionTitle("Executive Summary");
  text(
    result.summary ||
      "No summary was returned for this document. Review the flagged sections below for detail.",
    { size: 10.5, gap: 15 },
  );

  // ---- AI section ----
  sectionTitle(`Flagged AI Sentences (${result.aiFlags.length})`);
  if (!result.aiFlags.length) {
    text("No AI-generated sentences were detected.", { color: MUTED });
  }
  result.aiFlags.forEach((f, i) => {
    ensure(34);
    text(`${i + 1}. [${f.confidence}]`, { bold: true, size: 10.5, color: AI, gap: 14 });
    text(`"${f.sentence}"`, { size: 10, indent: 16, gap: 14 });
    text(f.reason, { size: 9.5, color: MUTED, indent: 16, gap: 13 });
    y += 6;
  });

  // ---- Plagiarism section ----
  sectionTitle(`Plagiarism Matches (${result.plagiarismMatches.length})`);
  if (!result.plagiarismMatches.length) {
    text("No matching sources were found.", { color: MUTED });
  }
  result.plagiarismMatches.forEach((m, i) => {
    ensure(34);
    text(`${i + 1}. ${m.source} — ${m.similarity}% match`, {
      bold: true,
      size: 10.5,
      color: PLAG,
      gap: 14,
    });
    text(`"${m.sentence}"`, { size: 10, indent: 16, gap: 14 });
    if (m.url) text(m.url, { size: 9, color: MUTED, indent: 16, gap: 13 });
    y += 6;
  });

  if (result.mocked) {
    y += 12;
    text("Note: generated with demo data (no detection provider configured).", {
      size: 9,
      color: MUTED,
    });
  }

  // ---- Footers ----
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text("GREAT Checker — AI & Plagiarism Analysis Report", margin, ph - 24);
    doc.text(`Page ${p} of ${pages}`, pw - margin - 52, ph - 24);
  }

  doc.save(`great-checker-${title.replace(/\W+/g, "-").toLowerCase() || "report"}.pdf`);
}