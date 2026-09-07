import { createFileRoute } from "@tanstack/react-router";

import { PageHero, Prose } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [
      { title: "Cookie Policy — Great Media Checker" },
      {
        name: "description",
        content:
          "The cookies and local storage Great Media Checker uses to keep you signed in and remember your preferences, and how to control them.",
      },
      { property: "og:title", content: "Cookie Policy — Great Media Checker" },
      {
        property: "og:description",
        content: "What we store in your browser, why, and how to clear it.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Cookies,
});

function Cookies() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Legal"
        title="Cookie policy"
        subtitle="We keep browser storage to the minimum needed to run the platform."
      />
      <Prose>
        <h2>What we store</h2>
        <ul>
          <li>
            <span className="text-foreground font-medium">Session storage.</span> After you sign in,
            your browser holds a session token so you stay signed in between pages. Removing it signs
            you out.
          </li>
          <li>
            <span className="text-foreground font-medium">Preference storage.</span> Small settings
            such as your most recent checks on this device, so the interface behaves consistently.
          </li>
        </ul>

        <h2>What we do not use</h2>
        <p>
          We do not run advertising cookies, and we do not sell browsing information to advertisers
          or data brokers.
        </p>

        <h2>Controlling storage</h2>
        <p>
          You can clear cookies and site data at any time from your browser settings. Doing so signs
          you out and clears locally held preferences; your account, credits, documents and reports
          are unaffected because they live on your account, not in your browser.
        </p>

        <h2>Changes</h2>
        <p>
          If we add any new category of browser storage, this page will be updated to describe it
          before it is used.
        </p>
      </Prose>
    </SiteShell>
  );
}
