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
  const sentences = splitSentences(text);
  const numW = 26;
  const bodyW = c.width - numW - 8;

  sentences.forEach((sentence, i) => {
    const info = flagged.get(normalize(sentence));
    doc.setFont("helvetica", info ? "bold" : "normal");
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
    doc.text(String(i + 1).padStart(2, "0"), margin, top + 9);

    doc.setFont("helvetica", info ? "bold" : "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...INK);
    let ly = top + 9;
    for (const l of lines) {
      doc.text(l, margin + numW + (info ? 12 : 6), ly);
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
}

/* ---------------------------------------------------------------
   1. AI Writing Report (Turnitin AI overview style)
---------------------------------------------------------------- */

export function buildAiReport(result: AnalysisResult, title: string, text: string): jsPDF {
  const c = newDoc();
  const { doc, margin, pw } = c;
  const label = "AI Writing Overview";
  runningHead(c, label, title);

  const highCount = result.aiFlags.filter((f) => f.confidence === "High").length;
  const paraphrased = Math.max(
    0,
    Math.round((result.aiFlags.filter((f) => f.confidence !== "High").length /
      Math.max(1, result.aiFlags.length)) * result.aiScore),
  );
  const aiOnly = Math.max(0, result.aiScore - paraphrased);

  c.y = 96;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.setTextColor(...INK);
  doc.text(`${result.aiScore}% detected as AI`, margin, c.y);
  c.y += 16;
  paragraph(
    c,
    "The percentage indicates the combined amount of likely AI-generated text as well as likely AI-generated text that was also likely AI-paraphrased.",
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
  doc.text("Caution: Review required.", boxX + 14, 134);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const cautionLines = doc.splitTextToSize(
    "It is essential to understand the limitations of AI detection before making decisions about a student's work. Scores are indicators, not proof, and should be combined with human judgement.",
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
  doc.text("Detection Groups", margin, c.y);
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
  group(highCount, "AI-generated only", aiOnly, "Likely AI-generated text from a large-language model.", [70, 190, 190]);
  group(
    result.aiFlags.length - highCount,
    "AI-generated text that was AI-paraphrased",
    paraphrased,
    "Likely AI-generated text that was likely revised using an AI-paraphrase tool or word spinner.",
    AI,
  );

  doc.setDrawColor(...RULE);
  doc.line(margin, c.y, pw - margin, c.y);
  c.y += 18;
  paragraph(c, "Disclaimer", { size: 8.5, bold: true, gap: 12 });
  paragraph(
    c,
    "Our AI writing assessment is designed to help educators identify text that might be prepared by a generative AI tool. It may not always be accurate (it may produce false positive or false negative results), so it should not be used as the sole basis for adverse actions against a student.",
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
  paragraph(c, `Flagged AI Sentences (${result.aiFlags.length})`, { size: 14, bold: true, gap: 24 });
  if (!result.aiFlags.length) paragraph(c, "No AI-generated sentences were detected.", { color: MUTED });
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
  paragraph(c, "Highlighted lines were flagged as likely AI-generated.", { size: 9, color: MUTED, gap: 18 });
  const map = new Map<string, { color: RGB; soft: RGB; tag: string }>();
  result.aiFlags.forEach((f) =>
    map.set(normalize(f.sentence), { color: AI, soft: AI_SOFT, tag: `AI · ${f.confidence.toUpperCase()}` }),
  );
  renderDocumentBody(c, text, map, bodyHead);

  footers(c, "AI Writing Report");
  return doc;
}

export async function exportAiReport(result: AnalysisResult, title: string, text: string) {
  buildAiReport(result, title, text).save(fileName("great-checker-ai-report", title));
}

/* ---------------------------------------------------------------
   2. Similarity / Plagiarism Report (Turnitin originality style)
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
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...PLAG);
  doc.text("ORIGINALITY REPORT", margin, c.y);
  c.y += 8;
  doc.setDrawColor(...RULE);
  doc.line(margin, c.y, pw - margin, c.y);
  c.y += 34;

  const internet = result.plagiarismMatches.filter((m) => m.url).length;
  const total = Math.max(1, result.plagiarismMatches.length);
  const internetPct = Math.round((internet / total) * result.plagiarismScore);
  const publications = 0;
  const otherPct = Math.max(0, result.plagiarismScore - internetPct - publications);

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
  stat(margin, result.plagiarismScore, "Similarity index", true);
  stat(margin + colW, internetPct, "Internet sources", false);
  stat(margin + colW * 2, publications, "Publications", false);
  stat(margin + colW * 3, otherPct, "Other matches", false);
  c.y += 34;
  doc.setDrawColor(...RULE);
  doc.line(margin, c.y, pw - margin, c.y);
  c.y += 22;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...PLAG);
  doc.text("PRIMARY SOURCES", margin, c.y);
  c.y += 18;

  if (!result.plagiarismMatches.length) {
    paragraph(c, "No matching sources were found for this submission.", { color: MUTED });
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
    doc.text(m.url ? "Internet Source" : "Repeated / boilerplate text", margin + 30, ny);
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
  paragraph(c, "Highlighted lines matched a source listed above.", { size: 9, color: MUTED, gap: 18 });
  const map = new Map<string, { color: RGB; soft: RGB; tag: string }>();
  result.plagiarismMatches.forEach((m, i) =>
    map.set(normalize(m.sentence), {
      color: SOURCE_COLORS[i % SOURCE_COLORS.length]!,
      soft: PLAG_SOFT,
      tag: `SOURCE ${i + 1} · ${m.similarity}%`,
    }),
  );
  renderDocumentBody(c, text, map, bodyHead);

  footers(c, "Similarity Report");
  return doc;
}

export async function exportPlagiarismReport(result: AnalysisResult, title: string, text: string) {
  buildPlagiarismReport(result, title, text).save(fileName("great-checker-similarity-report", title));
}
