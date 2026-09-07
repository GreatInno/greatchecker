import { createFileRoute } from "@tanstack/react-router";

import { PageHero, Prose } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Great Media Checker" },
      {
        name: "description",
        content:
          "The terms that govern your use of Great Media Checker, including accounts, credits, acceptable use and the limits of our reports.",
      },
      { property: "og:title", content: "Terms of Service — Great Media Checker" },
      {
        property: "og:description",
        content: "Accounts, credits, acceptable use and the limits of our analysis.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Terms,
});

function Terms() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Legal"
        title="Terms of Service"
        subtitle="By creating an account or running a check you agree to these terms."
      />
      <Prose>
        <h2>The service</h2>
        <p>
          {BRAND.company} provides document similarity checking and AI-content detection through the
          Great Media Checker platform. {BRAND.independence}
        </p>

        <h2>Your account</h2>
        <ul>
          <li>You must give accurate registration details and keep your password private.</li>
          <li>You are responsible for activity carried out through your account.</li>
          <li>Accounts are for the named holder; institutional seats are managed by the institution.</li>
        </ul>

        <h2>Credits and plans</h2>
        <ul>
          <li>Similarity credits and AI credits are separate and are consumed separately.</li>
          <li>Each plan carries a maximum document size, measured in words.</li>
          <li>Credits are consumed when a check completes and are not transferable between accounts.</li>
        </ul>

        <h2>Acceptable use</h2>
        <ul>
          <li>Only submit content you own or are authorised to submit.</li>
          <li>Do not use the service to harass, defame or unlawfully accuse anyone.</li>
          <li>Do not attempt to disrupt, reverse engineer or overload the platform.</li>
        </ul>

        <h2>What our reports are, and are not</h2>
        <p>
          Similarity and AI-detection results are indicators produced by automated analysis. They are
          not proof of misconduct. Any decision about a person should involve human judgement and the
          author's own explanation. We do not accept liability for decisions taken solely on the
          basis of a score.
        </p>

        <h2>Availability</h2>
        <p>
          We work to keep the platform available, but we do not guarantee uninterrupted service.
          Maintenance and unforeseen faults may cause downtime.
        </p>

        <h2>Ending the agreement</h2>
        <p>
          You may stop using the service and request deletion of your account at any time. We may
          suspend accounts that breach these terms.
        </p>

        <h2>Changes</h2>
        <p>Updated terms will be published on this page.</p>
      </Prose>
    </SiteShell>
  );
}
