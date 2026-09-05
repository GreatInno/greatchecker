import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHero } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title: "Resources & Help Center — Great Media Checker" },
      {
        name: "description",
        content:
          "Guides on similarity scores, AI detection confidence, credits, supported file types and how to read your Great Media Checker reports.",
      },
      { property: "og:title", content: "Great Media Checker Help Center" },
      { property: "og:description", content: "Guides, FAQs and reading your reports." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Resources,
});

const FAQS = [
  {
    q: "What does the similarity score actually mean?",
    a: "It is the share of your document that matched material we found elsewhere. A high score is not automatically misconduct — properly quoted and referenced material still counts as matched text. Read the matched passages, not just the number.",
  },
  {
    q: "What does the AI score mean?",
    a: "It estimates how much of the writing behaves like machine-generated text. Each flagged sentence carries its own confidence level and an explanation, so you can judge the flags individually rather than relying on the headline figure.",
  },
  {
    q: "How do credits work?",
    a: "Similarity credits and AI credits are separate. Running a similarity check uses one similarity credit; running an AI check uses one AI credit. Your remaining balances are always shown on your dashboard.",
  },
  {
    q: "Which files can I upload?",
    a: "PDF, Word (.docx), plain text (.txt) and Markdown (.md). You can also paste text directly into the checker.",
  },
  {
    q: "Is there a document size limit?",
    a: "Yes. Each plan sets the maximum number of words allowed in a single check. If your document is larger, split it or move to a plan with a higher limit.",
  },
  {
    q: "Who can see my documents?",
    a: "Only you. If you belong to an institutional account, your institution administrator can see your usage. Your work is not added to any shared comparison pool.",
  },
  {
    q: "Can I download my reports?",
    a: "Yes. Every check produces two separate PDFs — an AI writing report and a similarity report — which you can download from the results screen or from your document history.",
  },
];

function Resources() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Resources"
        title="Help Center"
        subtitle="How the checks work, how to read your reports, and answers to the questions we are asked most."
      />
      <div className="mx-auto max-w-3xl px-5 py-12">
        <Accordion type="single" collapsible className="w-full">
          {FAQS.map((f, i) => (
            <AccordionItem key={f.q} value={`i${i}`}>
              <AccordionTrigger className="text-left text-sm font-semibold">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-sm leading-7">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="panel mt-10 flex flex-wrap items-center justify-between gap-4 p-6">
          <p className="text-sm">Still stuck? Send us the details and we will get back to you.</p>
          <Button asChild>
            <Link to="/contact">Contact support</Link>
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}
