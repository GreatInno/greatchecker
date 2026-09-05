import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — Similarity Checking & AI Detection" },
      {
        name: "description",
        content:
          "Sentence-level similarity matching, AI-writing detection with confidence levels, interactive document viewer and two separate downloadable PDF reports.",
      },
      { property: "og:title", content: "Great Media Checker Features" },
      {
        property: "og:description",
        content: "Similarity checking and AI content detection with detailed, separate reports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Features,
});

const SIMILARITY = [
  "Sentence-by-sentence matching against detected sources",
  "Match percentage and reference shown for every passage",
  "Primary source list ranked by contribution to the overall index",
  "Full document rendered line by line with matched lines highlighted",
  "Downloadable similarity report as a standalone PDF",
];

const AI = [
  "Every sentence scored for machine-generated writing patterns",
  "High, medium and low confidence bands on each flagged sentence",
  "A plain-language reason attached to each flag",
  "Detection groups summarising where AI writing clusters in the document",
  "Downloadable AI writing report as a standalone PDF",
];

export default function noop() {}

function Features() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Features"
        title="Two analyses, kept properly separate"
        subtitle="Similarity checking and AI-content detection each get their own score, their own highlighting and their own report."
      />
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-12 lg:grid-cols-2">
        <FeatureList
          title="Similarity checking"
          body="Find the parts of a document that match existing material, and see exactly where each match came from."
          items={SIMILARITY}
        />
        <FeatureList
          title="AI content detection"
          body="Understand which sentences read as machine-generated, and why they were flagged."
          items={AI}
        />
      </div>

      <div className="mx-auto max-w-6xl px-5 pb-12">
        <h2 className="font-display text-2xl font-bold">Everything else</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <Card
            title="Interactive document viewer"
            body="Read your document in a clean reader layout. Click a highlighted sentence and a side panel explains the flag."
          />
          <Card
            title="Upload almost anything"
            body="Drop in a PDF, Word document, plain text or Markdown file, or simply paste your text."
          />
          <Card
            title="Document history"
            body="Every check is saved to your account so you can reopen a report or download it again later."
          />
          <Card
            title="Separate credit balances"
            body="Similarity credits and AI credits are counted separately, with a clear document-size limit on each plan."
          />
          <Card
            title="Institutional dashboard"
            body="Administrators see their institution's credit pool, usage and member activity in one place."
          />
          <Card
            title="Desktop software"
            body="A desktop build for Windows, macOS and Linux is in preparation for offline-first workflows."
          />
        </div>
        <div className="mt-8">
          <Button asChild size="lg">
            <Link to="/check">Start Checking</Link>
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}

function FeatureList({ title, body, items }: { title: string; body: string; items: string[] }) {
  return (
    <section className="panel space-y-4 p-6">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <p className="text-muted-foreground text-sm leading-6">{body}</p>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm leading-6">
            <Check className="text-primary mt-1 h-4 w-4 shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Card({ title, body }: { title: string; body: string }) {
  return (
    <div className="panel space-y-2 p-5">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-muted-foreground text-sm leading-6">{body}</p>
    </div>
  );
}
