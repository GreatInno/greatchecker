import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  FileText,
  History,
  Loader2,
  ScanSearch,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { HighlightedDocument } from "@/components/highlighted-document";
import type { FlagDetail } from "@/components/highlighted-document";
import { ScoreGauge } from "@/components/score-gauge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Toaster } from "@/components/ui/sonner";
import { analyzeDocument } from "@/lib/analysis.functions";
import type { AnalysisResult, ScanRecord } from "@/lib/analysis-types";
import { exportAiReport, exportPlagiarismReport } from "@/lib/export-pdf";
import { extractText } from "@/lib/extract-text";
import { deleteScan, loadHistory, saveScan } from "@/lib/history";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GREAT Checker — AI Content & Plagiarism Detector" },
      {
        name: "description",
        content:
          "Upload or paste a document to get AI-detection and plagiarism scores, sentence-level highlights, source matches and a downloadable PDF report.",
      },
      { property: "og:title", content: "GREAT Checker — AI Content & Plagiarism Detector" },
      {
        property: "og:description",
        content: "Sentence-level AI and plagiarism detection with scores, highlights and PDF reports.",
      },
    ],
  }),
  component: Index,
});

const ACCEPT = ".pdf,.docx,.txt,.md";

function Index() {
  const analyze = useServerFn(analyzeDocument);
  const [text, setText] = useState("");
  const [title, setTitle] = useState("Untitled document");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analyzedText, setAnalyzedText] = useState("");
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const [mode, setMode] = useState<"both" | "ai" | "plag">("both");
  const [active, setActive] = useState<{ detail: FlagDetail; id: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => setHistory(loadHistory()), []);

  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean).length, [text]);

  const handleFile = useCallback(async (file: File) => {
    try {
      const content = await extractText(file);
      if (!content.trim()) throw new Error("No readable text found in that file.");
      setText(content);
      setTitle(file.name);
      toast.success(`Loaded ${file.name}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read that file.");
    }
  }, []);

  const runAnalysis = async () => {
    if (text.trim().length < 40) {
      toast.error("Add at least 40 characters of text to analyse.");
      return;
    }
    setLoading(true);
    try {
      const res = await analyze({ data: { text } });
      setResult(res);
      setAnalyzedText(text);
      setActive(null);
      const record = saveScan(res, text, title);
      setHistory((prev) => [record, ...prev].slice(0, 25));
      if (res.mocked) toast.info("Analysed with the built-in heuristic engine — no detection provider responded.");
      else toast.success("Analysis complete");
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth" }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Analysis failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Toaster />
      <header className="border-border/60 border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <img src="/great-logo.png" alt="GREAT Checker logo" className="h-11 w-11 rounded-lg" />
            <div>
              <h1 className="text-xl font-bold">
                GREAT <span className="text-gradient-brand">Checker</span>
              </h1>
              <p className="text-muted-foreground text-xs">AI content & plagiarism detection</p>
            </div>
          </div>
          <Badge variant="secondary" className="hidden sm:inline-flex">
            .pdf · .docx · .txt · .md
          </Badge>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-5 py-8">
        <Tabs defaultValue="scan" className="space-y-6">
          <TabsList>
            <TabsTrigger value="scan">
              <ScanSearch className="mr-2 h-4 w-4" /> New scan
            </TabsTrigger>
            <TabsTrigger value="history">
              <History className="mr-2 h-4 w-4" /> Past scans ({history.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scan" className="space-y-8">
            <section className="grid gap-5 lg:grid-cols-[minmax(0,320px)_1fr]">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) void handleFile(file);
                }}
                onClick={() => inputRef.current?.click()}
                className={`panel flex cursor-pointer flex-col items-center justify-center gap-3 p-8 text-center transition-colors ${
                  dragging ? "border-primary bg-accent/40" : "hover:border-primary/60"
                }`}
              >
                <Upload className="text-primary h-8 w-8" />
                <p className="font-display font-semibold">Drop a document here</p>
                <p className="text-muted-foreground text-xs">
                  or click to browse — PDF, DOCX, TXT, Markdown
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  accept={ACCEPT}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleFile(file);
                    e.target.value = "";
                  }}
                />
              </div>

              <div className="panel space-y-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="text-primary h-4 w-4" />
                    <span className="max-w-[240px] truncate font-medium">{title}</span>
                  </div>
                  <p className="text-muted-foreground text-xs tabular-nums">
                    {words} words · {text.length} characters
                  </p>
                </div>
                <Textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste or type the text you want to check…"
                  className="min-h-[240px] resize-y"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <Button onClick={runAnalysis} disabled={loading} size="lg">
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing…
                      </>
                    ) : (
                      <>
                        <ScanSearch className="mr-2 h-4 w-4" /> Analyze Document
                      </>
                    )}
                  </Button>
                  {text && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setText("");
                        setTitle("Untitled document");
                      }}
                    >
                      <X className="mr-2 h-4 w-4" /> Clear
                    </Button>
                  )}
                </div>
              </div>
            </section>

            {result && (
              <section ref={resultsRef} className="space-y-6">
                <div className="grid gap-5 md:grid-cols-[repeat(2,minmax(0,240px))_1fr]">
                  <ScoreGauge label="AI Detection" value={result.aiScore} tone="ai" />
                  <ScoreGauge label="Plagiarism" value={result.plagiarismScore} tone="plag" />
                  <div className="panel flex flex-col justify-between gap-4 p-6">
                    <div>
                      <h2 className="text-lg font-semibold">Summary</h2>
                      <p className="text-muted-foreground mt-2 text-sm leading-6">
                        {result.summary || "No summary returned for this document."}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        size="lg"
                        onClick={() => void exportAiReport(result, title, analyzedText)}
                      >
                        <Download className="mr-2 h-4 w-4" /> AI Writing Report PDF
                      </Button>
                      <Button
                        size="lg"
                        variant="secondary"
                        onClick={() => void exportPlagiarismReport(result, title, analyzedText)}
                      >
                        <Download className="mr-2 h-4 w-4" /> Similarity Report PDF
                      </Button>
                      {result.mocked && <Badge variant="outline">Heuristic engine</Badge>}
                    </div>
                  </div>
                </div>

                <div className="panel p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold">Document viewer</h2>
                    <div className="flex gap-2">
                      {(["both", "ai", "plag"] as const).map((m) => (
                        <Button
                          key={m}
                          size="sm"
                          variant={mode === m ? "default" : "secondary"}
                          onClick={() => setMode(m)}
                        >
                          {m === "both" ? "All" : m === "ai" ? "AI only" : "Plagiarism only"}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="text-muted-foreground mb-4 flex gap-4 text-xs">
                    <span className="flex items-center gap-2">
                      <span className="mark-ai inline-block h-3 w-6" /> AI-generated
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="mark-plag inline-block h-3 w-6" /> Possible plagiarism
                    </span>
                  </div>
                  <div className="grid gap-5 lg:grid-cols-[1fr_minmax(0,300px)]">
                    <HighlightedDocument
                      text={analyzedText}
                      result={result}
                      mode={mode}
                      activeId={active?.id ?? null}
                      onSelect={(detail, id) => setActive({ detail, id })}
                    />
                    <aside className="border-border/70 bg-card/60 h-fit rounded-xl border p-4 lg:sticky lg:top-6">
                      {!active && (
                        <p className="text-muted-foreground text-sm leading-6">
                          Hover or click any highlighted sentence to see why it was flagged.
                        </p>
                      )}
                      {active?.detail.kind === "ai" && (
                        <div className="space-y-2">
                          <Badge className="text-[11px]">
                            {active.detail.flag.confidence} confidence · AI
                          </Badge>
                          <p className="text-sm leading-6 italic">
                            “{active.detail.flag.sentence}”
                          </p>
                          <p className="text-muted-foreground text-xs leading-5">
                            {active.detail.flag.reason}
                          </p>
                        </div>
                      )}
                      {active?.detail.kind === "plag" && (
                        <div className="space-y-2">
                          <Badge variant="outline" className="text-[11px]">
                            {active.detail.match.similarity}% match · Plagiarism
                          </Badge>
                          <p className="text-sm font-medium">{active.detail.match.source}</p>
                          <p className="text-sm leading-6 italic">
                            “{active.detail.match.sentence}”
                          </p>
                          {active.detail.match.url && (
                            <a
                              href={active.detail.match.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="text-primary inline-block text-xs break-all underline"
                            >
                              {active.detail.match.url}
                            </a>
                          )}
                        </div>
                      )}
                    </aside>
                  </div>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  <div className="panel p-5">
                    <h2 className="mb-4 text-lg font-semibold">
                      Flagged AI sentences ({result.aiFlags.length})
                    </h2>
                    <ul className="space-y-3">
                      {result.aiFlags.map((flag, i) => (
                        <li key={i} className="border-border/70 rounded-lg border p-3">
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <Badge
                              variant={flag.confidence === "High" ? "default" : "secondary"}
                              className="text-[11px]"
                            >
                              {flag.confidence} confidence
                            </Badge>
                          </div>
                          <p className="text-sm leading-6">{flag.sentence}</p>
                          <p className="text-muted-foreground mt-1 text-xs">{flag.reason}</p>
                        </li>
                      ))}
                      {!result.aiFlags.length && (
                        <li className="text-muted-foreground text-sm">
                          No AI-generated sentences detected.
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="panel p-5">
                    <h2 className="mb-4 text-lg font-semibold">
                      Plagiarism matches ({result.plagiarismMatches.length})
                    </h2>
                    <ul className="space-y-3">
                      {result.plagiarismMatches.map((match, i) => (
                        <li key={i} className="border-border/70 rounded-lg border p-3">
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-sm font-medium">{match.source}</span>
                            <Badge variant="outline">{match.similarity}% similar</Badge>
                          </div>
                          <p className="text-sm leading-6">{match.sentence}</p>
                          {match.url && (
                            <a
                              href={match.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="text-primary mt-1 inline-block text-xs break-all underline"
                            >
                              {match.url}
                            </a>
                          )}
                        </li>
                      ))}
                      {!result.plagiarismMatches.length && (
                        <li className="text-muted-foreground text-sm">No matching sources found.</li>
                      )}
                    </ul>
                  </div>
                </div>
              </section>
            )}
          </TabsContent>

          <TabsContent value="history">
            <div className="panel divide-border/70 divide-y">
              {history.map((scan) => (
                <div key={scan.id} className="flex flex-wrap items-center gap-4 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{scan.title}</p>
                    <p className="text-muted-foreground text-xs">
                      {new Date(scan.createdAt).toLocaleString()} · {scan.wordCount} words
                    </p>
                  </div>
                  <Badge variant="secondary">AI {scan.aiScore}%</Badge>
                  <Badge variant="secondary">Plagiarism {scan.plagiarismScore}%</Badge>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setText(scan.text);
                      setAnalyzedText(scan.text);
                      setTitle(scan.title);
                      setResult(scan);
                      toast.success("Scan restored — see the New scan tab.");
                    }}
                  >
                    Open
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Download AI writing report"
                    onClick={() => void exportAiReport(scan, scan.title, scan.text)}
                  >
                    <Download className="h-4 w-4" /> AI
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Download similarity report"
                    onClick={() => void exportPlagiarismReport(scan, scan.title, scan.text)}
                  >
                    <Download className="h-4 w-4" /> Similarity
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setHistory(deleteScan(scan.id))}
                    aria-label="Delete scan"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {!history.length && (
                <p className="text-muted-foreground p-8 text-center text-sm">
                  No scans yet. Analyse a document to build your history.
                </p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
