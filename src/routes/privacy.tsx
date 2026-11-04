import { createFileRoute } from "@tanstack/react-router";

import { PageHero, Prose } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Great Media Checker" },
      {
        name: "description",
        content:
          "How Great Media Checker collects, uses, stores and deletes the documents and account information you provide.",
      },
      { property: "og:title", content: "Privacy Policy — Great Media Checker" },
      {
        property: "og:description",
        content: "What we collect, why we collect it, and how long we keep it.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Privacy,
});

function Privacy() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Legal"
        title="Privacy Policy"
        subtitle="This policy explains what information we hold, why we hold it and what you can ask us to do with it."
      />
      <Prose>
        <h2>Who we are</h2>
        <p>
          {BRAND.company} operates the Great Media Checker platform. {BRAND.independence}
        </p>

        <h2>Information we collect</h2>
        <ul>
          <li>Account information: your name, email address and password credentials.</li>
          <li>
            Your date of birth, used to verify you are old enough for an account — and, if you are
            under 18, the email address of the parent or guardian who gave permission.
          </li>
          <li>
            Documents and text you submit for a similarity or AI-content check, together with the
            resulting scores and reports.
          </li>
          <li>
            Usage information: the number of checks you run, credits consumed and the dates of
            activity.
          </li>
          <li>Messages you send us through the contact or institutional access forms.</li>
        </ul>

        <h2>Why we use it</h2>
        <ul>
          <li>To run the checks you request and return your reports.</li>
          <li>To maintain your credit balances, subscription and document history.</li>
          <li>To answer your support requests.</li>
          <li>To keep the service secure and to prevent abuse.</li>
        </ul>

        <h2>Your documents</h2>
        <p>
          Submitted text is stored against your account so that you can reopen a report later. We do
          not sell your documents, and we do not publish them. You can delete any document from your
          dashboard, which removes its stored text and report.
        </p>

        <h2>Sharing</h2>
        <p>
          We share information only with the infrastructure and analysis providers needed to run the
          service, and only to the extent required. We do not sell personal information. We may
          disclose information where the law requires it.
        </p>

        <h2>Retention</h2>
        <p>
          Documents and reports are kept until you delete them or close your account. Account and
          billing records are kept for as long as we are required to keep them.
        </p>

        <h2>Your rights</h2>
        <p>
          You can ask for a copy of the information we hold about you, ask us to correct it, or ask
          us to delete your account and its contents. You can delete your own account at any time
          from the Settings tab of your dashboard; you can also use the contact form and we will act
          on the request.
        </p>

        <h2>Changes</h2>
        <p>
          If this policy changes, the updated version will appear on this page. Continuing to use the
          service after a change means you accept the updated policy.
        </p>
      </Prose>
    </SiteShell>
  );
}
