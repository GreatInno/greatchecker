import { createFileRoute } from "@tanstack/react-router";

import { PageHero, Prose } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Great Media Checker — Who We Are" },
      {
        name: "description",
        content:
          "Great Media Checker is an independent document integrity platform offering similarity checking and AI-content detection for students, researchers and institutions.",
      },
      { property: "og:title", content: "About Great Media Checker" },
      { property: "og:description", content: "An independent document integrity technology platform." },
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
        eyebrow="About us"
        title="An independent document integrity platform"
        subtitle={`${BRAND.name} helps writers, students, lecturers and organisations understand their documents before they submit or publish them.`}
      />
      <Prose>
        <h2>What we do</h2>
        <p>
          We analyse written work in two separate ways. A similarity analysis looks for passages
          that match existing material and reports each match with its own percentage and
          reference. An AI-content analysis looks at how the writing itself behaves and reports the
          sentences that read as machine-generated, each with a confidence level and an
          explanation.
        </p>
        <h2>Why the two analyses are separate</h2>
        <p>
          Matching text and machine-written text are different problems, and mixing them in one
          number hides useful detail. We keep the scores, the highlighting and the downloadable
          reports separate so that a reader can judge each on its own terms.
        </p>
        <h2>How we treat your work</h2>
        <p>
          Documents you submit are stored against your account and are visible only to you, and to
          your institution administrator if you belong to an institutional account. We do not add
          your work to a shared comparison pool.
        </p>
        <h2>Independence</h2>
        <p>{BRAND.independence}</p>
        <h2>Who we serve</h2>
        <ul>
          <li>Students preparing assignments, projects and theses</li>
          <li>Lecturers and supervisors reviewing submitted work</li>
          <li>Researchers and authors preparing manuscripts</li>
          <li>Departments, faculties and organisations with shared credit pools</li>
        </ul>
      </Prose>
    </SiteShell>
  );
}
