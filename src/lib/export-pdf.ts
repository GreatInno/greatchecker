import { jsPDF } from "jspdf";

import type { AnalysisResult } from "./analysis-types";

const INK: [number, number, number] = [32, 30, 28];
const MUTED: [number, number, number] = [110, 105, 100];
const BRAND: [number, number, number] = [214, 122, 40];
const AI: [number, number, number] = [104, 90, 214];
const PLAG: [number, number, number] = [200, 70, 40];
const RISK_HIGH: [number, number, number] = [199, 45, 45];
const RISK_MID: [number, number, number] = [201, 138, 26];
const RISK_LOW: [number, number, number] = [32, 128, 88];

function riskOf(v: number): { label: string; color: [number, number, number] } {
  if (v >= 70) return { label: "HIGH RISK", color: RISK_HIGH };
  if (v >= 35) return { label: "MODERATE", color: RISK_MID };
  return { label: "LOW RISK", color: RISK_LOW };
}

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
  const gap = 18;
  const boxW = (width - gap) / 2;
  const boxH = 104;
  const metric = (x: number, label: string, value: number, accent: [number, number, number]) => {
    const risk = riskOf(value);
    // bold bordered grid box
    doc.setFillColor(252, 250, 248);
    doc.setDrawColor(...risk.color);
    doc.setLineWidth(1.6);
    doc.roundedRect(x, y, boxW, boxH, 6, 6, "FD");
    doc.setLineWidth(0.5);
    // accent header strip
    doc.setFillColor(...accent);
    doc.rect(x + 1, y + 1, boxW - 2, 22, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(label.toUpperCase(), x + 12, y + 16);
    // big value
    doc.setFontSize(38);
    doc.setTextColor(...risk.color);
    doc.text(`${value}%`, x + 12, y + 68);
    // progress bar
    const barY = y + 78;
    const barW = boxW - 24;
    doc.setFillColor(232, 228, 222);
    doc.roundedRect(x + 12, barY, barW, 7, 3.5, 3.5, "F");
    doc.setFillColor(...risk.color);
    doc.roundedRect(x + 12, barY, Math.max(3, (barW * value) / 100), 7, 3.5, 3.5, "F");
    // risk badge
    doc.setFontSize(9);
    doc.setTextColor(...risk.color);
    const bw = doc.getTextWidth(risk.label) + 14;
    doc.setDrawColor(...risk.color);
    doc.roundedRect(x + boxW - 12 - bw, y + 44, bw, 18, 4, 4, "S");
    doc.text(risk.label, x + boxW - 12 - bw + 7, y + 56);
    doc.setDrawColor(228, 222, 216);
  };
  metric(margin, "AI Detection Score", result.aiScore, AI);
  metric(margin + boxW + gap, "Plagiarism Score", result.plagiarismScore, PLAG);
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
    // measure block height
    doc.setFont("helvetica", "bolditalic");
    doc.setFontSize(10);
    const quote = doc.splitTextToSize(`“${f.sentence}”`, width - 44) as string[];
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const reason = doc.splitTextToSize(f.reason, width - 56) as string[];
    const blockH = 26 + quote.length * 14 + 10 + reason.length * 12 + 12;
    ensure(blockH + 8);

    const top = y;
    doc.setFillColor(252, 251, 255);
    doc.setDrawColor(222, 218, 240);
    doc.roundedRect(margin, top, width, blockH, 6, 6, "FD");
    doc.setFillColor(...AI);
    doc.rect(margin, top + 1, 4, blockH - 2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(...AI);
    doc.text(`${i + 1}.  [${f.confidence.toUpperCase()} CONFIDENCE]`, margin + 16, top + 18);

    let iy = top + 34;
    doc.setFont("helvetica", "bolditalic");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    for (const l of quote) {
      doc.text(l, margin + 16, iy);
      iy += 14;
    }

    const rBoxTop = iy - 4;
    const rBoxH = reason.length * 12 + 14;
    doc.setFillColor(240, 238, 235);
    doc.roundedRect(margin + 28, rBoxTop, width - 44, rBoxH, 4, 4, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    let ry = rBoxTop + 13;
    for (const l of reason) {
      doc.text(l, margin + 38, ry);
      ry += 12;
    }

    y = top + blockH + 10;
  });

  // ---- Plagiarism section ----
  sectionTitle(`Plagiarism Matches (${result.plagiarismMatches.length})`);
  if (!result.plagiarismMatches.length) {
    text("No matching sources were found.", { color: MUTED });
  }
  result.plagiarismMatches.forEach((m, i) => {
    doc.setFont("helvetica", "bolditalic");
    doc.setFontSize(10);
    const quote = doc.splitTextToSize(`“${m.sentence}”`, width - 44) as string[];
    const blockH = 24 + (m.url ? 14 : 0) + 10 + quote.length * 14 + 10;
    ensure(blockH + 8);

    const top = y;
    doc.setFillColor(255, 251, 249);
    doc.setDrawColor(240, 214, 206);
    doc.roundedRect(margin, top, width, blockH, 6, 6, "FD");
    doc.setFillColor(...PLAG);
    doc.rect(margin, top + 1, 4, blockH - 2, "F");

    // structured row: Source | Match % | URL
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(...PLAG);
    const head = `${i + 1}.  ${m.source}`;
    doc.text(head, margin + 16, top + 17);
    const pct = `${m.similarity}% MATCH`;
    doc.setTextColor(...INK);
    doc.text(pct, margin + width - 16 - doc.getTextWidth(pct), top + 17);
    doc.setDrawColor(240, 214, 206);
    doc.line(margin + 16, top + 23, margin + width - 16, top + 23);

    let iy = top + 36;
    if (m.url) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(...MUTED);
      doc.text(m.url, margin + 16, iy);
      iy += 14;
    }
    doc.setFont("helvetica", "bolditalic");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    for (const l of quote) {
      doc.text(l, margin + 16, iy);
      iy += 14;
    }

    y = top + blockH + 10;
  });

  if (result.mocked) {
    y += 12;
    text("Note: scores produced by the built-in local heuristic engine (no third-party detection API key configured).", {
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