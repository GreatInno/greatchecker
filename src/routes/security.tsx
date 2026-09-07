import { createFileRoute } from "@tanstack/react-router";

import { PageHero, Prose } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";

export const Route = createFileRoute("/security")({
  head: () => ({
    meta: [
      { title: "Security — Great Media Checker" },
      {
        name: "description",
        content:
          "How Great Media Checker protects accounts and documents: encrypted transport, per-account isolation, access control and responsible disclosure.",
      },
      { property: "og:title", content: "Security — Great Media Checker" },
      {
        property: "og:description",
        content: "Encrypted transport, per-account isolation and responsible disclosure.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Security,
});

function Security() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Trust"
        title="Security"
        subtitle="The practical measures we use to keep accounts and submitted documents protected."
      />
      <Prose>
        <h2>Transport and storage</h2>
        <p>
          All traffic between your browser and the platform runs over encrypted connections. Account
          data, documents and reports are stored in a managed database with encryption at rest.
        </p>

        <h2>Account isolation</h2>
        <p>
          Every document and report is bound to the account that created it, and access rules are
          enforced at the database level rather than only in the interface. One account cannot read
          another account's documents, even by manipulating requests.
        </p>

        <h2>Authentication</h2>
        <ul>
          <li>Passwords are stored only as salted hashes; nobody at the company can read them.</li>
          <li>Sessions expire and can be ended by signing out.</li>
          <li>Administrative functions require a separate role that ordinary accounts do not hold.</li>
        </ul>

        <h2>Institutional accounts</h2>
        <p>
          Institution administrators can see usage across their seats. They do not automatically gain
          access to the content of documents submitted by individual members unless the institution
          configures that arrangement.
        </p>

        <h2>Reporting a vulnerability</h2>
        <p>
          If you believe you have found a security problem, please tell us through the contact form
          before disclosing it publicly. Include the steps needed to reproduce it. We will confirm
          receipt and keep you informed while we investigate.
        </p>
      </Prose>
    </SiteShell>
  );
}
