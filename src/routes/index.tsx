import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  Building2,
  FileSearch,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { SiteShell } from "@/components/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import { getPlatformStats } from "@/lib/platform.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Great Media Checker — Similarity & AI Content Detection" },
      {
        name: "description",
        content:
          "Great Media Checker analyses documents for similarity and AI-generated writing, with sentence-level highlighting and downloadable reports.",
      },
      { property: "og:title", content: "Great Media Checker — Similarity & AI Content Detection" },
      {
        property: "og:description",
        content:
          "An independent document integrity platform for students, researchers and institutions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const stats = useServerFn(getPlatformStats);
  const { data } = useQuery({ queryKey: ["platform-stats"], queryFn: () => stats({}) });

  return (
    <SiteShell>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[1.1fr_1fr] lg:py-24">
          <div className="space-y-6">
            <Badge variant="secondary" className="rounded-full">
              Independent document integrity platform
            </Badge>
            <h1 className="font-display text-4xl leading-tight font-bold sm:text-5xl">
              Check any document for <span className="text-gradient-brand">similarity</span> and{" "}
              <span className="text-gradient-brand">AI-generated writing</span>
            </h1>
            <p className="text-muted-foreground max-w-xl text-base leading-7">
              {BRAND.name} is a document and academic integrity technology platform. Upload your
              work and get a similarity analysis, an AI-content analysis, sentence-by-sentence
              highlighting and professional reports you can download and share.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/check">
                  Start Checking <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link to="/pricing">See pricing</Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link to="/institutional-access">Institutional access</Link>
              </Button>
            </div>
            <p className="text-muted-foreground text-xs">{BRAND.independence}</p>
          </div>

          <div className="relative">
            <div className="bg-primary/15 absolute -inset-4 rounded-3xl blur-2xl" aria-hidden />
            <div className="panel relative space-y-6 overflow-hidden p-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-muted-foreground text-xs font-medium tracking-[0.18em] uppercase">
                    Live platform activity
                  </p>
                  <h2 className="font-display mt-1 text-xl font-bold">Real numbers, updated live</h2>
                </div>
                <span className="border-border/60 text-muted-foreground flex items-center gap-2 rounded-full border px-3 py-1 text-[11px]">
                  <span className="bg-primary inline-block h-2 w-2 animate-pulse rounded-full" />
                  Live
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Stat label="Registered users" value={data?.users} />
                <Stat label="Documents analysed" value={data?.documents} />
                <Stat label="Reports generated" value={data?.reports} />
                <Stat label="Institutions" value={data?.institutions} />
              </div>

              <div className="border-border/60 flex flex-wrap items-center gap-3 border-t pt-5">
                <Button asChild size="sm">
                  <Link to="/check">Check a document</Link>
                </Button>
                <Button asChild size="sm" variant="ghost">
                  <Link to="/features">How it works</Link>
                </Button>
              </div>

              <p className="text-muted-foreground text-xs leading-5">
                These figures are read live from our own platform records. We do not publish
                estimated or promotional numbers.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10">
        <h2 className="font-display text-2xl font-bold">What you can do</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <Feature
            icon={<FileSearch className="h-5 w-5" />}
            title="Similarity checking"
            body="Compare your text against matched sources and see each matched passage with its percentage and reference."
          />
          <Feature
            icon={<Sparkles className="h-5 w-5" />}
            title="AI content detection"
            body="See which sentences read as machine-generated, with a confidence level and a plain-language explanation."
          />
          <Feature
            icon={<BookOpenCheck className="h-5 w-5" />}
            title="Separate downloadable reports"
            body="Download an AI writing report and a similarity report as two distinct, presentation-ready PDFs."
          />
          <Feature
            icon={<BarChart3 className="h-5 w-5" />}
            title="Credits and usage"
            body="Similarity credits and AI credits are tracked separately, so you always know exactly what you have left."
          />
          <Feature
            icon={<Building2 className="h-5 w-5" />}
            title="Institutional accounts"
            body="Departments and schools can run shared credit pools with an administrator view over usage."
          />
          <Feature
            icon={<ShieldCheck className="h-5 w-5" />}
            title="Private by default"
            body="Your documents are stored against your account only, and are never shown to other users."
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="panel grid gap-6 p-8 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold">Ready to check your first document?</h2>
            <p className="text-muted-foreground mt-2 text-sm leading-6">
              Create a free account and get starter similarity and AI credits straight away.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Button asChild size="lg">
              <Link to="/auth">Create free account</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to="/features">Explore features</Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

function Stat({ label, value }: { label: string; value?: number | undefined }) {
  return (
    <div className="border-border/70 bg-background/60 hover:border-primary/50 rounded-2xl border p-4 transition-colors">
      <p className="font-display text-3xl font-bold tabular-nums">
        {value === undefined ? "—" : value.toLocaleString()}
      </p>
      <p className="text-muted-foreground mt-1 text-xs">{label}</p>
    </div>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="panel space-y-2 p-5">
      <div className="text-primary">{icon}</div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-muted-foreground text-sm leading-6">{body}</p>
    </div>
  );
}
