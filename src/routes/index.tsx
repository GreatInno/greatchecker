import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowRight,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  FileSearch,
  FileText,
  GraduationCap,
  Microscope,
  ShieldCheck,
  Upload,
  Users,
  Wand2,
} from "lucide-react";

import { SiteShell } from "@/components/site-shell";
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
          "Check documents for similarity and AI-generated writing in minutes, with sentence-level highlighting and two downloadable reports.",
      },
      { property: "og:title", content: "Great Media Checker — Similarity & AI Content Detection" },
      {
        property: "og:description",
        content: "Know your work is original before you submit it. Similarity + AI reports in minutes.",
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
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="bg-primary/20 pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full blur-3xl"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pt-16 pb-20 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
          <div className="space-y-7">
            <span className="border-primary/40 bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold">
              <span className="bg-primary h-1.5 w-1.5 animate-pulse rounded-full" />
              Similarity + AI detection in one place
            </span>
            <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight sm:text-6xl">
              Submit with <span className="text-gradient-brand">confidence.</span>
              <br />
              Know it's original first.
            </h1>
            <p className="text-muted-foreground max-w-xl text-lg leading-8">
              Upload an essay, thesis or article and see exactly which sentences match other
              sources or read as AI-written — highlighted line by line, with two clean reports to
              download.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 px-6 text-base">
                <Link to="/auth">
                  Check a document free <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary" className="h-12 px-6 text-base">
                <Link to="/pricing">View plans</Link>
              </Button>
            </div>
            <ul className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {["2 free AI checks", "2 free similarity checks", "No card needed"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="text-primary h-4 w-4" /> {t}
                </li>
              ))}
            </ul>
          </div>

          <ReportPreview />
        </div>
      </section>

      {/* Live platform dashboard */}
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-deep p-6 sm:p-10">
          <div
            aria-hidden
            className="bg-primary/10 pointer-events-none absolute -top-24 -right-20 h-80 w-80 rounded-full blur-3xl"
          />
          <div
            aria-hidden
            className="border-border/40 pointer-events-none absolute inset-0 bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-[size:44px_44px] opacity-25 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
          />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-widest uppercase">
                  Live platform activity
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
                  Numbers that update in real time
                </h2>
              </div>
              <span className="border-primary/40 bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold">
                <span className="bg-primary h-1.5 w-1.5 animate-pulse rounded-full" />
                Live data
              </span>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <DashStat icon={<Users className="h-5 w-5" />} label="Registered users" value={data?.users} />
              <DashStat icon={<FileSearch className="h-5 w-5" />} label="Documents analysed" value={data?.documents} />
              <DashStat icon={<FileText className="h-5 w-5" />} label="Reports generated" value={data?.reports} />
              <DashStat icon={<Building2 className="h-5 w-5" />} label="Institutions" value={data?.institutions} />
            </div>
            <div className="border-border/60 text-muted-foreground mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-5 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="bg-success h-1.5 w-1.5 rounded-full" /> All checks running normally
              </span>
              <span>Reports are generated instantly after every scan.</span>
              <Link to="/pricing" className="text-primary hover:underline">
                See plans →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionHead eyebrow="How it works" title="Three steps. A few minutes." />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <Step n="01" icon={<Upload className="h-5 w-5" />} title="Upload or paste">
            PDF, Word, TXT or Markdown — or paste text straight in.
          </Step>
          <Step n="02" icon={<Wand2 className="h-5 w-5" />} title="We analyse every sentence">
            Each line is checked for matched sources and AI-writing patterns.
          </Step>
          <Step n="03" icon={<FileText className="h-5 w-5" />} title="Review & download">
            Click any highlight for the reason, then download both PDF reports.
          </Step>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <SectionHead eyebrow="Features" title="Everything you need before you submit" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <Feature icon={<FileSearch className="h-5 w-5" />} title="Similarity checking">
            Matched passages with percentages and source links.
          </Feature>
          <Feature icon={<Microscope className="h-5 w-5" />} title="AI content detection">
            Sentence-level confidence with a plain-language explanation.
          </Feature>
          <Feature icon={<BookOpenCheck className="h-5 w-5" />} title="Two separate reports">
            An AI Writing Report and a Similarity Report, ready to share.
          </Feature>
          <Feature icon={<GraduationCap className="h-5 w-5" />} title="Student sharing plans">
            Split a credit pool with classmates and save together.
          </Feature>
          <Feature icon={<Building2 className="h-5 w-5" />} title="Institutional access">
            Schools and departments get an admin view of usage.
          </Feature>
          <Feature icon={<ShieldCheck className="h-5 w-5" />} title="Private by default">
            Your documents belong to your account only.
          </Feature>
        </div>
      </section>

      {/* Audience */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["Students", "Catch accidental matches and AI-sounding lines before your lecturer does."],
            ["Researchers", "Check theses, papers and proposals before submission or publication."],
            ["Institutions", "Give staff and students one trusted checking workspace."],
          ].map(([t, b]) => (
            <div key={t} className="panel p-6">
              <p className="text-primary text-xs font-semibold tracking-widest uppercase">For</p>
              <h3 className="font-display mt-1 text-2xl font-bold">{t}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-6">{b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="border-primary/30 relative overflow-hidden rounded-3xl border p-10 text-center sm:p-14">
          <div aria-hidden className="bg-primary/15 absolute inset-0 blur-2xl" />
          <div className="relative space-y-5">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Your first two checks are on us.
            </h2>
            <p className="text-muted-foreground mx-auto max-w-lg">
              Create a free account in seconds and see your document highlighted line by line.
            </p>
            <Button asChild size="lg" className="h-12 px-8 text-base">
              <Link to="/auth">
                Get started free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <p className="text-muted-foreground text-xs">{BRAND.independence}</p>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

function ReportPreview() {
  return (
    <div className="relative">
      <div className="bg-primary/20 absolute -inset-6 rounded-[2rem] blur-3xl" aria-hidden />
      <div className="panel relative overflow-hidden p-0">
        <div className="border-border/60 flex items-center justify-between border-b px-5 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <FileText className="text-primary h-4 w-4" /> research-essay.docx
          </div>
          <span className="text-muted-foreground text-xs">1,248 words</span>
        </div>
        <div className="grid grid-cols-2 gap-3 p-5">
          <Gauge label="AI writing" value={18} />
          <Gauge label="Similarity" value={7} />
        </div>
        <div className="space-y-3 px-5 pb-6 text-sm leading-7">
          <p className="text-muted-foreground">
            Climate adaptation in coastal cities requires coordinated planning.{" "}
            <mark className="bg-primary/25 text-foreground rounded px-1">
              Furthermore, it is important to note that resilience is multifaceted.
            </mark>{" "}
            Local data shows flooding has doubled since 2010.{" "}
            <mark className="bg-destructive/25 text-foreground rounded px-1">
              Sea levels have risen about 20 cm since 1900.
            </mark>
          </p>
          <div className="border-border/60 bg-background/70 rounded-xl border p-3 text-xs">
            <p className="font-semibold">Why this was flagged</p>
            <p className="text-muted-foreground mt-1">
              Formulaic transition and generic phrasing typical of AI-generated text.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Gauge({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-border/70 bg-background/60 rounded-2xl border p-4">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="font-display mt-1 text-3xl font-bold">{value}%</p>
      <div className="bg-muted mt-3 h-1.5 overflow-hidden rounded-full">
        <div className="bg-primary h-full rounded-full" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-primary text-xs font-semibold tracking-widest uppercase">{eyebrow}</p>
      <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">{title}</h2>
    </div>
  );
}

function DashStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: number | undefined;
}) {
  return (
    <div className="border-border/60 bg-card/70 rounded-2xl border p-5 transition-colors hover:border-primary/40">
      <div className="bg-primary/15 text-primary flex h-9 w-9 items-center justify-center rounded-lg">
        {icon}
      </div>
      <p className="font-display mt-4 text-3xl font-bold tabular-nums sm:text-4xl">
        {value === undefined ? "—" : value.toLocaleString()}
      </p>
      <p className="text-muted-foreground mt-1 text-xs">{label}</p>
    </div>
  );
}

function Step({
  n,
  icon,
  title,
  children,
}: {
  n: string;
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="panel relative p-6">
      <span className="font-display text-muted-foreground/30 absolute top-4 right-5 text-4xl font-bold">
        {n}
      </span>
      <div className="bg-primary/15 text-primary flex h-10 w-10 items-center justify-center rounded-xl">
        {icon}
      </div>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="text-muted-foreground mt-1 text-sm leading-6">{children}</p>
    </div>
  );
}

function Feature({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="panel hover:border-primary/50 space-y-2 p-6 transition-colors">
      <div className="text-primary">{icon}</div>
      <h3 className="font-semibold">{title}</h3>
      <p className="text-muted-foreground text-sm leading-6">{children}</p>
    </div>
  );
}
