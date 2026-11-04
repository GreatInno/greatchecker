import { createFileRoute } from "@tanstack/react-router";

import { PageHero, Prose } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/data-protection")({
  head: () => ({
    meta: [
      { title: "Data Protection — Great Media Checker" },
      {
        name: "description",
        content:
          "Data protection at Great Media Checker: lawful basis, data subject rights, retention, sub-processors and requests for deletion.",
      },
      { property: "og:title", content: "Data Protection — Great Media Checker" },
      {
        property: "og:description",
        content: "Lawful basis, rights, retention and how to make a data request.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DataProtection,
});

function DataProtection() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Trust"
        title="Data protection"
        subtitle="How we treat personal information and academic work submitted to the platform."
      />
      <Prose>
        <h2>Controller</h2>
        <p>
          {BRAND.company} is responsible for the personal information processed through Great Media
          Checker. Where an institution buys access for its staff or students, the institution and
          the company share responsibility as set out in the institutional agreement.
        </p>

        <h2>Lawful basis</h2>
        <ul>
          <li>Performing the contract: running the checks you ask for and keeping your account.</li>
          <li>Legitimate interests: keeping the service secure and preventing abuse.</li>
          <li>Consent: optional communications, which you can withdraw at any time.</li>
        </ul>

        <h2>Your rights</h2>
        <ul>
          <li>Access a copy of the information we hold about you.</li>
          <li>Correct information that is wrong or incomplete.</li>
          <li>Delete your documents, reports and account.</li>
          <li>Object to a particular use, or ask us to restrict it.</li>
          <li>Receive your data in a portable form.</li>
        </ul>
        <p>
          Send any of these requests through the contact form. We will verify that the request comes
          from the account holder before acting on it.
        </p>

        <h2>Student and author work</h2>
        <p>
          Submitted work remains the intellectual property of its author. We use it only to produce
          the requested report. We do not add submitted work to a public repository, and we do not
          license it to third parties.
        </p>

        <h2>Age verification and student data</h2>
        <p>
          Every account must pass an age check at registration: we ask for a date of birth and
          refuse accounts for anyone under 13. For account holders aged 13 to 17, we record the
          email address of a parent or guardian and their permission before the account is created.
          These details are stored only with the account record and are used solely for this
          purpose.
        </p>

        <h2>Sub-processors</h2>
        <p>
          We use infrastructure and analysis providers to host the platform and run detection. They
          act on our instructions, under contract, and may not use the data for their own purposes.
        </p>

        <h2>Retention and deletion</h2>
        <p>
          Documents and reports are kept until you delete them or close your account. You can delete
          your entire account yourself from the Settings tab of your dashboard: that removes your
          profile, credit and subscription records and every document and report stored on the
          account. Anonymous usage counts may remain in aggregate statistics.
        </p>

        <h2>Incidents</h2>
        <p>
          If a breach affects your personal information, we will notify affected accounts and, where
          required, the relevant authority, without undue delay.
        </p>
      </Prose>
    </SiteShell>
  );
}
