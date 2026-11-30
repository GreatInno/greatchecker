import { createFileRoute } from "@tanstack/react-router";

import { PageHero, Prose } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Great Media Checker — Our Mission, Platform & Leadership" },
      { name: "description", content: "Discover Great Media Checker's mission, document review approach, commitment to responsible academic integrity, and the people building the platform." },
      { property: "og:title", content: "About Great Media Checker" },
      { property: "og:description", content: "Our mission, approach to document review, and leadership." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

function About() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="About Great Media Checker"
        title="Helping people review their work with greater clarity"
        subtitle="We are building practical document-review tools that make it easier for students, researchers, educators and organisations to examine written work, understand potential issues and make informed decisions."
      />
      <Prose>
        <h2>Our mission</h2>
        <p>
          Great Media Checker was created to make document review more accessible and
          understandable. We believe people should be able to examine their writing before
          submission or publication, see which passages deserve attention, and receive findings
          that are presented clearly rather than being reduced to a single unexplained score.
        </p>
        <h2>What the platform offers</h2>
        <p>
          Great Media Checker brings two distinct review workflows into one workspace:
          writing-pattern analysis and repeated-text analysis. Users can submit supported
          documents or paste text, review highlighted passages and explanations, and download
          a report to support their own assessment.
        </p>
        <ul>
          <li><strong>Writing-pattern review:</strong> highlights language patterns that may deserve closer human review.</li>
          <li><strong>Repeated-text review:</strong> identifies repeated passages within the submitted document.</li>
          <li><strong>Readable reports:</strong> presents findings and context in a format users can revisit and discuss.</li>
          <li><strong>Flexible access:</strong> supports individual users, student groups and institutional workflows.</li>
        </ul>
        <h2>Our approach to responsible review</h2>
        <p>
          Automated indicators are not final academic judgements. A writing-pattern signal cannot
          prove who wrote a passage, and repeated text within a document is not the same as a
          verified match against the internet, journals or an external academic database. Our
          current analysis should be treated as an initial review aid, not as a replacement for
          source verification, professional judgement or institutional procedures.
        </p>
        <p>
          We encourage users to open the relevant passages, check their original sources, consider
          the surrounding context and make decisions only after appropriate human review.
        </p>
        <h2>Who we serve</h2>
        <ul>
          <li><strong>Students:</strong> review assignments, projects, dissertations and theses before submission.</li>
          <li><strong>Researchers and authors:</strong> examine manuscripts, proposals and other written work.</li>
          <li><strong>Lecturers and supervisors:</strong> support constructive conversations about writing and document quality.</li>
          <li><strong>Institutions:</strong> provide a shared workspace for departments, faculties and academic teams.</li>
        </ul>
        <h2>Privacy and respect for submitted work</h2>
        <p>
          We understand that documents can contain original ideas, research and personal information.
          Our platform is designed around account-based access and clear user controls. Please review
          our Privacy Policy and Data Protection page for details about information handling,
          retention and your available choices.
        </p>
        <h2>Independent technology</h2>
        <p>{BRAND.independence}</p>
        <p>
          Great Media Checker is developed as a standalone product with its own workflows and
          product direction. Our goal is to keep improving the clarity, usefulness and accessibility
          of document review tools for users in Nigeria and beyond.
        </p>
      </Prose>
      <section className="border-y border-border bg-secondary/35 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-9 px-5 md:grid-cols-[minmax(260px,0.8fr)_1.2fr]">
          <div className="mx-auto w-full max-w-sm">
            <img src="/great-leadership.jpg" alt="Okoh Great, CEO of Great Media Checker" className="aspect-square w-full rounded-2xl border border-border bg-muted object-contain p-2 shadow-xl" />
          </div>
          <div>
            <p className="text-primary text-xs font-bold uppercase tracking-[0.18em]">Leadership</p>
            <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">The leadership behind the platform</h2>
            <p className="mt-5 text-xl font-bold">Okoh Great</p>
            <p className="text-primary mt-1 text-sm font-semibold">CEO, Great Media Checker · Founder &amp; CEO, Great Media Enterprise</p>
            <p className="text-muted-foreground mt-4 text-sm leading-7">
              Okoh Great is a Nigerian technology entrepreneur, full-stack developer, AI website
              designer, data analyst and digital marketer. He founded Great Media Enterprise and
              leads the product direction and development of Great Media Checker. His work focuses
              on building practical digital products and accessible technology solutions for
              students, researchers, businesses and organisations.
            </p>
            <div className="mt-5 flex flex-wrap gap-4">
              <a className="inline-flex text-sm font-semibold text-primary transition-colors hover:underline" href="https://www.linkedin.com/in/okohgreat/" target="_blank" rel="noreferrer noopener">Connect on LinkedIn ↗</a>
              <a className="inline-flex text-sm font-semibold text-primary transition-colors hover:underline" href="https://greatmediaenterprise.vercel.app" target="_blank" rel="noreferrer noopener">Great Media Enterprise ↗</a>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
