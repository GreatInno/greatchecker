import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { FileUp, Loader2, Sparkles, FileSearch, Download } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { HighlightedDocument, type FlagDetail } from "@/components/highlighted-document";
import { PageHero } from "@/components/page-hero";
import { ScoreGauge } from "@/components/score-gauge";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { runCheck } from "@/lib/account.functions";
import type { AnalysisResult } from "@/lib/analysis-types";
import { exportAiReport, exportPlagiarismReport } from "@/lib/export-pdf";
import { extractText } from "@/lib/extract-text";

export const Route = createFileRoute("/check")({
  head: () => ({
    meta: [
      { title: "Check a Document — Great Media Checker" },
      {
        name: "description",
        content:
          "Upload or paste your document to run a similarity check or an AI-content check, with sentence-level highlighting and downloadable reports.",
      },
      { property: "og:title", content: "Check a Document — Great Media Checker" },
      {
        property: "og:description",
        content: "Run similarity and AI-writing analysis on your own documents.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckPage,
});

function CheckPage() {
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();
  const run = useServerFn(runCheck);
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("Untitled document");
  const [text, setText] = useState("");
  const [kind, setKind] = useState<"similarity" | "ai" | "combined">("similarity");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analysed, setAnalysed] = useState("");
  const [detail, setDetail] = useState<{ detail: FlagDetail; id: string } | null>(null);

  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean).length, [text]);

  async function loadFile(file: File) {
    try {
      const content = await extractText(file);
      setText(content);
      setTitle(file.name.replace(/\.[^.]+$/, ""));
      toast.success(`Loaded ${file.name}`);
    } catch {
      toast.error("That file could not be read. Try a .pdf, .docx, .txt or .md file.");
    }
  }

  async function analyse() {
    if (words < 10) {
      toast.error("Add a bit more text before running a check.");
      return;
    }
    setBusy(true);
    setDetail(null);
    try {
      const res = await run({ data: { text, title: title || "Untitled document", kind } });
      setResult(res.result);
      setAnalysed(text);
      queryClient.invalidateQueries({ queryKey: ["account"] });
      queryClient.invalidateQueries({ queryKey: ["scans"] });
      toast.success("Analysis complete.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The check could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  if (!loading && !user) {
    return (
      <AppShell>
        <PageHero
          eyebrow="Start checking"
          title="Sign in to check a document"
          subtitle="Checks are tied to your account so your credits, documents and reports stay private to you."
        />
        <div className="mx-auto max-w-3xl px-5 py-10">
          <Button asChild size="lg">
            <Link to="/auth">Login or create a free account</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHero
        eyebrow="Document check"
        title="Upload or paste your document"
        subtitle="Supported files: PDF, DOCX, TXT and Markdown. Choose similarity, AI content, or a combined review. Each option uses its own credit balance."
      />

      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10">
        <div className="panel space-y-5 p-6">
          <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="doc-title">
                Document name
              </label>
              <Input id="doc-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <span className="text-sm font-medium">Check type</span>
              <Tabs value={kind} onValueChange={(v) => setKind(v as "similarity" | "ai" | "combined")}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="similarity">Similarity</TabsTrigger>
                  <TabsTrigger value="ai">AI content</TabsTrigger>
                  <TabsTrigger value="combined">Combined</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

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
              if (file) void loadFile(file);
            }}
            onClick={() => fileRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
              dragging ? "border-primary bg-primary/5" : "border-border"
            }`}
          >
            <FileUp className="text-primary h-6 w-6" />
            <p className="text-sm font-medium">Drag and drop your file here, or click to browse</p>
            <p className="text-muted-foreground text-xs">PDF, DOCX, TXT, MD</p>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.docx,.txt,.md"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void loadFile(file);
              }}
            />
          </div>

          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="…or paste your text here"
            className="min-h-[220px]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground text-xs">
              {words.toLocaleString()} words · {text.length.toLocaleString()} characters
            </p>
            <Button onClick={analyse} disabled={busy} size="lg">
              {busy ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analysing…
                </>
              ) : kind === "ai" ? (
                <>
                  <Sparkles className="mr-2 h-4 w-4" /> Run AI check
                </>
              ) : kind === "combined" ? (
                <>
                  <Sparkles className="mr-2 h-4 w-4" /> Run combined check
                </>
              ) : (
                <>
                  <FileSearch className="mr-2 h-4 w-4" /> Run similarity check
                </>
              )}
            </Button>
          </div>
        </div>

        {result && (
          <div className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <ScoreGauge
                label={"Writing-pattern signals"}
                value={result.aiScore}
                tone="ai"
              />
              <ScoreGauge
                label="Local similarity estimate"
                value={result.plagiarismScore}
                tone="plag"
              />
            </div>

            <div
              role="status"
              className="border-primary/20 bg-primary/5 text-muted-foreground border-l-4 p-4 text-sm leading-6"
            >
              <strong className="text-foreground">
                {"Local document review"}
              </strong>{" "}
              {result.mocked
                ? "This local review highlights writing-pattern signals and repeated passages within the uploaded document. It does not search external sources and cannot prove AI authorship or plagiarism."
                : "AI writing signals are indicators, not proof of authorship. Similarity checks identify repeated passages within this document only; no external websites, academic repositories, or publisher databases are searched."}
            </div>

            <div className="panel space-y-3 p-6">
              <h2 className="font-display text-lg font-semibold">Executive summary</h2>
              <p className="text-muted-foreground text-sm leading-7">{result.summary}</p>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  onClick={() => exportAiReport(result, title, analysed)}
                >
                  <Download className="mr-2 h-4 w-4" /> AI Writing Report PDF
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => exportPlagiarismReport(result, title, analysed)}
                >
                  <Download className="mr-2 h-4 w-4" /> Similarity Report PDF
                </Button>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
              <div className="panel p-2">
                <HighlightedDocument
                  text={analysed}
                  result={result}
                  mode="both"
                  activeId={detail?.id}
                  onSelect={(d, id) => setDetail({ detail: d, id })}
                />
              </div>
              <aside className="panel space-y-3 p-5">
                <h3 className="font-display text-sm font-semibold tracking-wide uppercase">
                  Why this was flagged
                </h3>
                {!detail && (
                  <p className="text-muted-foreground text-sm leading-6">
                    Select any highlighted passage in the document to see the explanation here.
                  </p>
                )}
                {detail?.detail.kind === "ai" && (
                  <div className="space-y-2 text-sm">
                    <p className="font-medium">AI writing · {detail.detail.flag.confidence} confidence</p>
                    <p className="text-muted-foreground italic">“{detail.detail.flag.sentence}”</p>
                    <p className="text-muted-foreground leading-6">{detail.detail.flag.reason}</p>
                  </div>
                )}
                {detail?.detail.kind === "plag" && (
                  <div className="space-y-2 text-sm">
                    <p className="font-medium">
                      {detail.detail.match.url ? "External source match" : "Repeated text in this document"} · {detail.detail.match.similarity}% estimated overlap
                    </p>
                    <p className="text-muted-foreground text-xs">{detail.detail.match.source}</p>
                    <p className="text-muted-foreground italic">“{detail.detail.match.sentence}”</p>
                    {detail.detail.match.url && <a
                      className="text-primary text-xs break-all underline"
                      href={detail.detail.match.url}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {detail.detail.match.url}
                    </a>}
                  </div>
                )}
              </aside>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
