import { jsPDF } from "jspdf";

import type { AnalysisResult } from "./analysis-types";
import { splitSentences } from "./analysis-types";

type RGB = [number, number, number];

const INK: RGB = [28, 28, 30];
const MUTED: RGB = [120, 118, 116];
const RULE: RGB = [222, 220, 218];
const AI: RGB = [104, 90, 214];
const AI_SOFT: RGB = [232, 228, 252];
const PLAG: RGB = [214, 44, 62];
const PLAG_SOFT: RGB = [255, 226, 222];
const INFO_BG: RGB = [219, 236, 248];

const SOURCE_COLORS: RGB[] = [
  [226, 30, 46],
  [214, 40, 160],
  [124, 68, 214],
  [22, 170, 170],
  [40, 160, 70],
  [230, 140, 20],
];

interface Ctx {
  doc: jsPDF;
  pw: number;
  ph: number;
  margin: number;
  width: number;
  y: number;
}

function newDoc(): Ctx {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  const margin = 52;
  return { doc, pw, ph, margin, width: pw - margin * 2, y: margin };
}

function ensure(c: Ctx, needed: number, onNewPage?: (c: Ctx) => void) {
  if (c.y + needed > c.ph - 60) {
    c.doc.addPage();
    c.y = c.margin;
    onNewPage?.(c);
  }
}

function runningHead(c: Ctx, label: string, docName: string) {
  const { doc, margin, pw } = c;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...INK);
  doc.text("Great Media Checker", margin, 34);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...MUTED);
  doc.text(label, margin + 92, 34);
  const right = doc.splitTextToSize(docName, 220)[0] as string;
  doc.text(right, pw - margin - doc.getTextWidth(right), 34);
  doc.setDrawColor(...RULE);
  doc.line(margin, 46, pw - margin, 46);
  c.y = Math.max(c.y, 70);
}

function footers(c: Ctx, label: string) {
  const { doc, margin, pw, ph } = c;
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(`Great Media Checker — ${label}`, margin, ph - 26);
    doc.text(`Page ${p} of ${pages}`, pw - margin - 56, ph - 26);
  }
}

function paragraph(c: Ctx, value: string, opts: { size?: number; bold?: boolean; color?: RGB; gap?: number; indent?: number; maxWidth?: number } = {}) {
  const { size = 10, bold = false, color = INK, gap = 14, indent = 0, maxWidth } = opts;
  const { doc, margin } = c;
  doc.setFont("helvetica", bold ? "bold" : "normal");
  doc.setFontSize(size);
  doc.setTextColor(...color);
  const lines = doc.splitTextToSize(value, maxWidth ?? c.width - indent) as string[];
  for (const l of lines) {
    ensure(c, gap);
    doc.text(l, margin + indent, c.y + gap - 4);
    c.y += gap;
  }
}

function fileName(prefix: string, title: string) {
  return `${prefix}-${title.replace(/\W+/g, "-").toLowerCase() || "report"}.pdf`;
}

/* ---------------------------------------------------------------
   Line-by-line document rendering with sentence highlights
---------------------------------------------------------------- */

function normalize(s: string) {
  return s.replace(/\s+/g, " ").trim().toLowerCase();
}

function renderDocumentBody(
  c: Ctx,
  text: string,
  flagged: Map<string, { color: RGB; soft: RGB; tag: string }>,
  head: () => void,
) {
  const { doc, margin } = c;
  // Preserve every source line (including blank paragraph breaks) and number each sentence row.
  const sourceLines = text.replace(/\r\n?/g, "\n").split("\n");
  const numW = 26;
  const bodyW = c.width - numW - 8;
  let rowNumber = 0;
  sourceLines.forEach((sourceLine) => {
    if (!sourceLine.trim()) {
      c.y += 7;
      return;
    }
    splitSentences(sourceLine).forEach((sentence) => {
      rowNumber += 1;
      const info = flagged.get(normalize(sentence));
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      const lines = doc.splitTextToSize(sentence, bodyW - (info ? 12 : 0)) as string[];
      const blockH = lines.length * 13 + (info ? 16 : 6);
      ensure(c, blockH + 4, () => head());
      const top = c.y;
      if (info) {
        doc.setFillColor(...info.soft);
        doc.rect(margin + numW, top - 2, c.width - numW, blockH, "F");
        doc.setFillColor(...info.color);
        doc.rect(margin + numW, top - 2, 3, blockH, "F");
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text(String(rowNumber).padStart(2, "0"), margin, top + 9);
      doc.setFont("helvetica", info ? "bold" : "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(...INK);
      let ly = top + 9;
      for (const line of lines) {
        doc.text(line, margin + numW + (info ? 12 : 6), ly);
        ly += 13;
      }
      if (info) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(...info.color);
        const tw = doc.getTextWidth(info.tag);
        doc.text(info.tag, margin + c.width - tw - 6, top + blockH - 1);
      }
      c.y = top + blockH + 4;
    });
  });
}
/* ---------------------------------------------------------------
   1. AI Writing Report (AI writing overview style)
---------------------------------------------------------------- */

export function buildAiReport(result: AnalysisResult, title: string, text: string): jsPDF {
  const c = newDoc();
  const { doc, margin, pw } = c;
  const label = "AI Writing Overview";
  runningHead(c, label, title);

  c.y = 96;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.setTextColor(...INK);
  doc.text(`${result.aiScore}% of words in flagged sentences`, margin, c.y);
  c.y += 16;
  paragraph(
    c,
    "This score reflects writing-pattern signals in the text. It cannot determine who wrote it or prove AI use.",
    { size: 9.5, color: [70, 68, 66], gap: 13, maxWidth: c.width * 0.44 },
  );

  // caution box (right column)
  const boxX = margin + c.width * 0.5;
  const boxW = c.width * 0.5;
  doc.setFillColor(...INFO_BG);
  doc.rect(boxX, 112, boxW, 100, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...INK);
  doc.text(result.mocked ? "Local writing-pattern review." : "Review the evidence.", boxX + 14, 134);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const cautionLines = doc.splitTextToSize(
    "Language-pattern flags are not proof of AI authorship. No Turnitin or external text database was searched. Review the original work and context before making decisions.",
    boxW - 28,
  ) as string[];
  let cy = 154;
  for (const l of cautionLines) {
    doc.text(l, boxX + 14, cy);
    cy += 12;
  }

  c.y = Math.max(c.y, 232);
  doc.setDrawColor(...RULE);
  doc.line(margin, c.y, pw - margin, c.y);
  c.y += 26;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...INK);
  doc.text("Writing-pattern review", margin, c.y);
  c.y += 24;

  const group = (count: number, name: string, pct: number, desc: string, dot: RGB) => {
    doc.setFillColor(...dot);
    doc.circle(margin + 8, c.y + 2, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...INK);
    doc.text(`${count}`, margin + 26, c.y + 6);
    doc.text(`${name}   ${pct}%`, margin + 40, c.y + 6);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    const lines = doc.splitTextToSize(desc, c.width - 60) as string[];
    let ly = c.y + 20;
    for (const l of lines) {
      doc.text(l, margin + 40, ly);
      ly += 12;
    }
    c.y = ly + 12;
  };
  group(
    result.aiFlags.length,
    "Sentences with language-pattern signals",
    result.aiScore,
    "These sentences matched local style heuristics. This is a review aid, not authorship evidence.",
    AI,
  );
  group(
    Math.max(0, splitSentences(text).length - result.aiFlags.length),
    "Other document sentences",
    Math.max(0, 100 - result.aiScore),
    "No local style signals were raised for these sentences; that does not establish how they were written.",
    [70, 190, 190],
  );

  doc.setDrawColor(...RULE);
  doc.line(margin, c.y, pw - margin, c.y);
  c.y += 18;
  paragraph(c, "Disclaimer", { size: 8.5, bold: true, gap: 12 });
  paragraph(
    c,
    "This heuristic review can produce false positives and false negatives. Do not use the score as the sole basis for an adverse decision about a student or writer.",
    { size: 8, color: MUTED, gap: 11 },
  );

  // Summary + word count strip
  c.y += 10;
  paragraph(c, `Document: ${title}    ·    Words: ${result.wordCount}    ·    Date: ${new Date().toLocaleString()}`, {
    size: 8.5,
    color: MUTED,
    gap: 12,
  });

  // ---- Flagged sentences detail ----
  doc.addPage();
  c.y = c.margin;
  runningHead(c, "AI Writing — Flagged Sentences", title);
  paragraph(c, `Writing-pattern sentences for review (${result.aiFlags.length})`, { size: 14, bold: true, gap: 24 });
  if (!result.aiFlags.length) paragraph(c, "No language-pattern signals were flagged in this heuristic review.", { color: MUTED });
  result.aiFlags.forEach((f, i) => {
    doc.setFont("helvetica", "bolditalic");
    doc.setFontSize(10);
    const quote = doc.splitTextToSize(`\u201C${f.sentence}\u201D`, c.width - 44) as string[];
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const reason = doc.splitTextToSize(f.reason, c.width - 56) as string[];
    const blockH = 26 + quote.length * 14 + 10 + reason.length * 12 + 12;
    ensure(c, blockH + 8, () => runningHead(c, "AI Writing — Flagged Sentences", title));
    const top = c.y;
    doc.setFillColor(252, 251, 255);
    doc.setDrawColor(...AI_SOFT);
    doc.roundedRect(margin, top, c.width, blockH, 6, 6, "FD");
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
    const rTop = iy - 4;
    doc.setFillColor(240, 238, 235);
    doc.roundedRect(margin + 28, rTop, c.width - 44, reason.length * 12 + 14, 4, 4, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    let ry = rTop + 13;
    for (const l of reason) {
      doc.text(l, margin + 38, ry);
      ry += 12;
    }
    c.y = top + blockH + 10;
  });

  // ---- Line-by-line document ----
  doc.addPage();
  c.y = c.margin;
  const bodyHead = () => runningHead(c, "AI Writing — Document Text", title);
  bodyHead();
  paragraph(c, "Document text, line by line", { size: 13, bold: true, gap: 20 });
  paragraph(c, "Highlighted lines contain writing-pattern signals for human review; they do not prove AI authorship.", { size: 9, color: MUTED, gap: 18 });
  const map = new Map<string, { color: RGB; soft: RGB; tag: string }>();
  result.aiFlags.forEach((f) =>
    map.set(normalize(f.sentence), { color: AI, soft: AI_SOFT, tag: `WRITING PATTERN · ${f.confidence.toUpperCase()}` }),
  );
  renderDocumentBody(c, text, map, bodyHead);

  footers(c, "AI Writing Report");
  return doc;
}

export async function exportAiReport(result: AnalysisResult, title: string, text: string) {
  buildAiReport(result, title, text).save(fileName("great-checker-ai-report", title));
}

/* ---------------------------------------------------------------
   2. Similarity / Plagiarism Report (originality report style)
---------------------------------------------------------------- */

export function buildPlagiarismReport(result: AnalysisResult, title: string, text: string): jsPDF {
  const c = newDoc();
  const { doc, margin, pw } = c;
  runningHead(c, "Similarity Report", title);

  c.y = 92;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(17);
  doc.setTextColor(...INK);
  const titleLines = doc.splitTextToSize(title, c.width) as string[];
  for (const l of titleLines) {
    doc.text(l, margin, c.y);
    c.y += 21;
  }
  c.y += 6;
  paragraph(
    c,
    "Local similarity review: only repeated passages inside this document are checked. No external websites, academic repositories, publisher collections, or commercial databases were searched; no external source matches are available.",
    { size: 8.5, color: MUTED, gap: 12 },
  );
  c.y += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...PLAG);
  doc.text("LOCAL SIMILARITY REVIEW", margin, c.y);
  c.y += 8;
  doc.setDrawColor(...RULE);
  doc.line(margin, c.y, pw - margin, c.y);
  c.y += 34;

  const totalWords = Math.max(1, result.wordCount);
  const repeatedWords = result.plagiarismMatches
    .filter((match) => !match.url)
    .reduce((sum, match) => sum + (splitSentences(match.sentence).join(" ").split(/\s+/).length * match.similarity) / 100, 0);
  const phraseWords = result.plagiarismMatches
    .filter((match) => Boolean(match.url))
    .reduce((sum, match) => sum + (splitSentences(match.sentence).join(" ").split(/\s+/).length * match.similarity) / 100, 0);
  const repeatedPct = Math.min(100, Math.round((repeatedWords / totalWords) * 100));
  const phrasePct = Math.min(100, Math.round((phraseWords / totalWords) * 100));
  const remainingPct = Math.max(0, 100 - repeatedPct - phrasePct);

  const stat = (x: number, value: number, label: string, big: boolean) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(big ? 34 : 26);
    doc.setTextColor(...(big ? PLAG : INK));
    const v = String(value);
    const vw = doc.getTextWidth(v);
    doc.text(v, x, c.y);
    doc.setFontSize(big ? 15 : 12);
    doc.text("%", x + vw + 3, c.y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(label.toUpperCase(), x, c.y + 15);
  };
  const colW = c.width / 4;
  stat(margin, result.plagiarismScore, "Local similarity estimate", true);
  stat(margin + colW, repeatedPct, "Repeated text", false);
  stat(margin + colW * 2, phrasePct, "Verified external matches", false);
  stat(margin + colW * 3, remainingPct, "Remaining text", false);
  c.y += 34;
  doc.setDrawColor(...RULE);
  doc.line(margin, c.y, pw - margin, c.y);
  c.y += 22;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...PLAG);
  doc.text("REPEATED-PASSAGE FINDINGS", margin, c.y);
  c.y += 18;

  if (!result.plagiarismMatches.length) {
    paragraph(c, "No repeated passages within this document were found. External sources were not searched.", { color: MUTED });
  }

  result.plagiarismMatches.forEach((m, i) => {
    const color = SOURCE_COLORS[i % SOURCE_COLORS.length]!;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11.5);
    const nameLines = doc.splitTextToSize(m.source, c.width - 110) as string[];
    const blockH = Math.max(46, nameLines.length * 16 + (m.url ? 32 : 22));
    ensure(c, blockH, () => runningHead(c, "Similarity Report", title));
    const top = c.y;
    doc.setFillColor(...color);
    doc.rect(margin, top + 2, 18, 18, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(String(i + 1), margin + 9 - doc.getTextWidth(String(i + 1)) / 2, top + 15);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11.5);
    doc.setTextColor(...color);
    let ny = top + 15;
    for (const l of nameLines) {
      doc.text(l, margin + 30, ny);
      ny += 16;
    }
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(
      m.url
        ? "Verified external source match"
        : "Repeated passage within this document",
      margin + 30,
      ny,
    );
    if (m.url) {
      doc.setFontSize(7.5);
      doc.text(doc.splitTextToSize(m.url, c.width - 130)[0] as string, margin + 30, ny + 10);
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(...INK);
    const pv = String(m.similarity);
    doc.text(pv, pw - margin - 22 - doc.getTextWidth(pv), top + 18);
    doc.setFontSize(10);
    doc.text("%", pw - margin - 18, top + 18);

    c.y = top + blockH;
    doc.setDrawColor(...RULE);
    doc.line(margin, c.y - 4, pw - margin, c.y - 4);
  });

  c.y += 12;
  paragraph(c, "Summary", { size: 11, bold: true, gap: 16 });
  paragraph(c, result.summary || "No summary was returned for this document.", { size: 9.5, gap: 13 });
  paragraph(c, `Words: ${result.wordCount}    ·    Date: ${new Date().toLocaleString()}`, {
    size: 8.5,
    color: MUTED,
    gap: 14,
  });

  // ---- Line-by-line document ----
  doc.addPage();
  c.y = c.margin;
  const bodyHead = () => runningHead(c, "Similarity — Document Text", title);
  bodyHead();
  paragraph(c, "Document text, line by line", { size: 13, bold: true, gap: 20 });
  paragraph(c, "Highlights show repeated passages within this document. No external source database was searched.", { size: 9, color: MUTED, gap: 18 });
  const map = new Map<string, { color: RGB; soft: RGB; tag: string }>();
  result.plagiarismMatches.forEach((m, i) =>
    map.set(normalize(m.sentence), {
      color: SOURCE_COLORS[i % SOURCE_COLORS.length]!,
      soft: PLAG_SOFT,
      tag: `REPEATED TEXT · ${m.similarity}%`,
    }),
  );
  renderDocumentBody(c, text, map, bodyHead);

  footers(c, "Similarity Report");
  return doc;
}

export async function exportPlagiarismReport(result: AnalysisResult, title: string, text: string) {
  buildPlagiarismReport(result, title, text).save(fileName("great-checker-similarity-report", title));
}
