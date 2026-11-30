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
const LOGO_URL = "/great-media-checker-logo.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Great Media Checker — Document Integrity Review" },
      {
        name: "description",
        content:
          "Review documents with writing-pattern indicators, repeated-text checks and clear downloadable findings. Human review remains essential.",
      },
      { property: "og:title", content: "Great Media Checker — Document Integrity Review" },
      {
        property: "og:description",
        content: "Review your document with clearer indicators and explanations before submission.",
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
      <section className="relative overflow-hidden bg-background">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-28 right-[6%] h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute bottom-0 left-[-7rem] h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
        </div>
        <div className="relative z-10 mx-auto flex min-h-[calc(100svh-69px)] max-w-7xl flex-col justify-center px-5 py-12 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
            <div>
              <img src={LOGO_URL} alt="Great Media Checker" className="mb-7 h-20 w-auto max-w-[260px] object-contain sm:h-24" />
              <h1 className="font-display mt-4 max-w-3xl text-4xl leading-[1.12] font-extrabold sm:text-6xl">
                Protect the integrity of your work. <span className="text-primary">Submit with confidence.</span>
              </h1>
              <p className="text-muted-foreground mt-6 max-w-2xl text-lg leading-8">
                Bring your document review into one focused workspace. Explore writing-pattern indicators, identify repeated passages within your text, and understand what deserves a closer look—before you submit or publish. Built for students, researchers and institutions.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 px-6 text-base shadow-lg shadow-primary/15">
                  <Link to="/auth">Check a document free <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
                  <Link to="/pricing">View plans</Link>
                </Button>
              </div>
              <ul className="text-muted-foreground mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
                {["2 free AI checks", "2 free similarity checks", "No card needed"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5"><CheckCircle2 className="text-primary h-4 w-4" /> {t}</li>
                ))}
              </ul>
            </div>
            <ReportPreview />
          </div>
          <div className="mt-12 border-t border-border pt-6">
            <p className="text-muted-foreground text-center text-xs font-bold uppercase tracking-[0.14em] sm:text-left">
              AI writing-pattern review · Document similarity review · Clearer reports
            </p>
          </div>
        </div>
      </section>

      {/* Live platform dashboard */}
      <section className="bg-deep py-16 text-primary-foreground sm:py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="relative overflow-hidden border border-primary/30 bg-deep p-6 sm:p-10">
          <div
            aria-hidden
            className="border-border/40 pointer-events-none absolute inset-0 bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] bg-[size:44px_44px] opacity-25 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
          />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-primary text-xs font-semibold tracking-widest uppercase">
                  A clearer review workflow
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
                  A more transparent way to review your writing
                </h2>
              </div>
              <span className="border-primary/50 bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold">
                <span className="bg-primary h-1.5 w-1.5 animate-pulse rounded-full" />
                Built for careful review
              </span>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <DashStat icon={<Users className="h-5 w-5" />} label="Registered users" value={data?.users} />
              <DashStat icon={<FileSearch className="h-5 w-5" />} label="Documents analysed" value={data?.documents} />
              <DashStat icon={<FileText className="h-5 w-5" />} label="Reports generated" value={data?.reports} />
              <DashStat icon={<Building2 className="h-5 w-5" />} label="Institutions" value={data?.institutions} />
            </div>
            <div className="border-primary-foreground/15 text-primary-foreground/65 mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-5 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="bg-success h-1.5 w-1.5 rounded-full" /> Designed to support responsible review
              </span>
              <span>Review indicators are prompts for further checking, not academic verdicts.</span>
              <Link to="/pricing" className="text-primary hover:underline">
                See plans →
              </Link>
            </div>
          </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <SectionHead eyebrow="How it works" title="Three steps. A few minutes." />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <Step n="01" icon={<Upload className="h-5 w-5" />} title="Upload or paste">
            Upload a supported document or paste your text to begin.
          </Step>
          <Step n="02" icon={<Wand2 className="h-5 w-5" />} title="We analyse every sentence">
            The platform reviews writing patterns and repeated text within the submitted document.
          </Step>
          <Step n="03" icon={<FileText className="h-5 w-5" />} title="Review & download">
            Review the highlighted passages and explanations, then download your report.
          </Step>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-border bg-secondary/55 py-20">
        <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="Features" title="Everything you need before you submit" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <Feature icon={<FileSearch className="h-5 w-5" />} title="Similarity checking">
            Identify repeated passages within the submitted document and review them in context.
          </Feature>
          <Feature icon={<Microscope className="h-5 w-5" />} title="AI content detection">
            Writing-pattern indicators with explanations to support human review—not proof of AI authorship.
          </Feature>
          <Feature icon={<BookOpenCheck className="h-5 w-5" />} title="Two separate reports">
            Downloadable findings that explain what was reviewed and what the indicators mean.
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
        </div></div>
      </section>

      {/* Audience */}
      <section className="mx-auto max-w-7xl px-5 py-20">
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

      {/* Leadership */}
      <section className="border-y border-border bg-secondary/35 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 md:grid-cols-[1fr_2fr]">
          <div className="mx-auto w-full max-w-sm">
            <img src="/great-leadership.jpg" alt="Okoh Great, CEO of Great Media Checker" className="aspect-square w-full rounded-2xl border border-border bg-muted object-contain shadow-xl" />
          </div>
          <div>
            <p className="text-primary text-xs font-bold uppercase tracking-[0.18em]">Leadership</p>
            <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Leadership behind Great Media Checker</h2>
            <p className="mt-5 text-xl font-bold">Okoh Great</p>
            <p className="text-primary mt-1 text-sm font-semibold">CEO of Great Media Checker · Founder &amp; CEO, Great Media Enterprise</p>
            <p className="text-muted-foreground mt-4 max-w-2xl text-sm leading-7">Okoh Great is a Nigerian technology entrepreneur, full-stack developer, AI website designer, data analyst and digital marketer. He founded Great Media Enterprise and leads the development of Great Media Checker, building practical digital tools that help students, researchers and organisations work with greater clarity and confidence.</p>
            <div className="mt-5 flex flex-wrap gap-4">
              <a className="inline-flex text-sm font-semibold text-primary hover:underline" href="https://www.linkedin.com/in/okohgreat/" target="_blank" rel="noreferrer">LinkedIn profile ↗</a>
              <a className="inline-flex text-sm font-semibold text-primary hover:underline" href="https://greatmediaenterprise.vercel.app" target="_blank" rel="noreferrer">Great Media Enterprise website ↗</a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-deep px-5 py-20 text-primary-foreground">
        <div className="mx-auto max-w-4xl text-center">
          <div className="space-y-5">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Your first two checks are on us.
            </h2>
            <p className="text-primary-foreground/70 mx-auto max-w-lg">
              Create a free account in seconds and see your document highlighted line by line.
            </p>
            <Button asChild size="lg" className="h-12 px-8 text-base">
              <Link to="/auth">
                Get started free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <p className="text-primary-foreground/55 text-xs">{BRAND.independence}</p>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}

function ReportPreview() {
  return (
    <div className="hero-showcase relative mx-auto w-full max-w-xl overflow-hidden rounded-[2rem] border border-border/70 bg-gradient-to-br from-card via-secondary/60 to-primary/10 p-4 shadow-[0_30px_90px_-35px_var(--color-deep)] sm:p-6">
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/15 blur-3xl" />
      <div className="relative mb-5 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Great Media Checker</p>
          <p className="mt-1 text-sm font-semibold">A clearer view of your document</p>
        </div>
        <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">DOCUMENT REVIEW</span>
      </div>
      <div className="hero-stage relative min-h-[350px] sm:min-h-[390px]">
        <div className="hero-slide hero-slide-one absolute inset-0">
          <div className="mx-auto h-full max-w-[390px] rotate-[-2deg] rounded-2xl border border-border bg-card p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2"><FileText className="h-5 w-5 text-primary" /><span className="text-sm font-bold">Research document</span></div>
              <span className="text-[10px] text-muted-foreground">DOC / PDF</span>
            </div>
            <div className="mt-5 space-y-3">
              <div className="h-3 w-3/4 rounded bg-muted" /><div className="h-2 w-full rounded bg-muted/80" /><div className="h-2 w-11/12 rounded bg-muted/80" />
              <div className="rounded-lg border border-primary/25 bg-primary/10 p-3"><div className="mb-2 h-2 w-1/3 rounded bg-primary/50" /><div className="h-2 w-full rounded bg-primary/30" /><div className="mt-2 h-2 w-4/5 rounded bg-primary/30" /></div>
              <div className="h-2 w-full rounded bg-muted/80" /><div className="h-2 w-10/12 rounded bg-muted/80" /><div className="h-2 w-4/5 rounded bg-muted/80" />
              <div className="mt-5 flex items-center gap-2 rounded-lg bg-secondary p-3 text-xs font-semibold"><Upload className="h-4 w-4 text-primary" /> Upload. Review. Understand.</div>
            </div>
          </div>
          <div className="absolute bottom-2 left-1 rounded-xl border border-border bg-card/95 px-4 py-3 shadow-lg backdrop-blur"><p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Step 01</p><p className="text-sm font-bold">Bring your document</p></div>
        </div>
        <div className="hero-slide hero-slide-two absolute inset-0">
          <div className="mx-auto h-full max-w-[390px] rotate-[1.5deg] rounded-2xl border border-border bg-card p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between border-b border-border pb-4"><div className="flex items-center gap-2"><FileSearch className="h-5 w-5 text-primary" /><span className="text-sm font-bold">Review highlights</span></div><span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-bold text-primary">ANALYSIS</span></div>
            <div className="mt-5 space-y-4 text-xs leading-6 text-muted-foreground">
              <p>Academic writing communicates ideas with clarity and evidence. <mark className="rounded bg-primary/20 px-1 text-foreground">Review highlighted writing patterns</mark> and compare them with your sources.</p>
              <p>Some passages may contain <mark className="rounded bg-orange-400/25 px-1 text-foreground">repeated wording within this document</mark>. Open each highlight to understand why it was flagged.</p>
              <p>Always check the original context before making a decision.</p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-secondary p-3"><p className="text-[10px] text-muted-foreground">Writing patterns</p><p className="mt-1 text-2xl font-extrabold text-primary">Review</p></div><div className="rounded-xl bg-secondary p-3"><p className="text-[10px] text-muted-foreground">Repeated text</p><p className="mt-1 text-2xl font-extrabold">Check</p></div></div>
          </div>
          <div className="absolute bottom-2 right-1 rounded-xl border border-border bg-card/95 px-4 py-3 shadow-lg backdrop-blur"><p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Step 02</p><p className="text-sm font-bold">See what needs a look</p></div>
        </div>
        <div className="hero-slide hero-slide-three absolute inset-0">
          <div className="mx-auto h-full max-w-[390px] rotate-[-1deg] rounded-2xl border border-border bg-card p-5 shadow-2xl sm:p-7">
            <div className="flex items-center gap-2 border-b border-border pb-4"><ShieldCheck className="h-5 w-5 text-primary" /><span className="text-sm font-bold">Your review report</span></div>
            <div className="mt-5 rounded-xl bg-primary/10 p-4"><p className="text-xs font-semibold text-primary">REPORT READY</p><p className="mt-1 text-xl font-extrabold">Clear findings</p><p className="mt-1 text-xs text-muted-foreground">A structured summary to guide your next steps.</p></div>
            <div className="mt-4 space-y-3"><div className="flex items-center justify-between rounded-lg border border-border p-3"><span className="text-xs font-medium">Writing pattern review</span><CheckCircle2 className="h-4 w-4 text-primary" /></div><div className="flex items-center justify-between rounded-lg border border-border p-3"><span className="text-xs font-medium">Repeated text review</span><CheckCircle2 className="h-4 w-4 text-primary" /></div><div className="flex items-center justify-between rounded-lg border border-border p-3"><span className="text-xs font-medium">Downloadable report</span><FileText className="h-4 w-4 text-primary" /></div></div>
            <div className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-primary py-3 text-xs font-bold text-primary-foreground"><FileText className="h-4 w-4" /> Ready for your review</div>
          </div>
          <div className="absolute bottom-2 left-1 rounded-xl border border-border bg-card/95 px-4 py-3 shadow-lg backdrop-blur"><p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Step 03</p><p className="text-sm font-bold">Understand your results</p></div>
        </div>
      </div>
      <div className="relative mt-4 flex items-center justify-center gap-2"><span className="h-1.5 w-8 rounded-full bg-primary" /><span className="h-1.5 w-3 rounded-full bg-primary/25" /><span className="h-1.5 w-3 rounded-full bg-primary/25" /><span className="ml-2 text-[10px] font-medium text-muted-foreground">AUTOMATIC PREVIEW</span></div>
    </div>
  );
}

function Gauge({ label, value }: { label: string; value: number }) {
  return (
    <div className="border-border/70 bg-secondary/45 rounded-lg border p-4">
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
    <div className="border-primary-foreground/15 bg-primary-foreground/5 border p-5 transition-colors hover:border-primary/50">
      <div className="bg-primary/15 text-primary flex h-9 w-9 items-center justify-center rounded-lg">
        {icon}
      </div>
      <p className="font-display mt-4 text-3xl font-bold tabular-nums sm:text-4xl">
        {value === undefined ? "—" : value.toLocaleString()}
      </p>
      <p className="text-primary-foreground/60 mt-1 text-xs">{label}</p>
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
