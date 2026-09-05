import { createFileRoute, Link } from "@tanstack/react-router";
import { Apple, Monitor, Terminal } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/download")({
  head: () => ({
    meta: [
      { title: "Download Software — Great Media Checker Desktop" },
      {
        name: "description",
        content:
          "The Great Media Checker desktop application for Windows, macOS and Linux is in preparation. The full platform runs in your browser today.",
      },
      { property: "og:title", content: "Great Media Checker Desktop" },
      { property: "og:description", content: "Desktop builds for Windows, macOS and Linux." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Download,
});

const BUILDS = [
  { icon: Monitor, os: "Windows", note: "Windows 10 and 11, 64-bit" },
  { icon: Apple, os: "macOS", note: "macOS 12 Monterey and later" },
  { icon: Terminal, os: "Linux", note: "Debian, Ubuntu and Fedora" },
];

function Download() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Download"
        title="Great Media Checker for desktop"
        subtitle="Desktop builds are in preparation. Until they are released we will not publish a download link, so nothing here points to an installer that does not exist."
      />
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="grid gap-5 md:grid-cols-3">
          {BUILDS.map(({ icon: Icon, os, note }) => (
            <div key={os} className="panel space-y-3 p-6">
              <Icon className="text-primary h-6 w-6" />
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold">{os}</h2>
                <Badge variant="secondary">In preparation</Badge>
              </div>
              <p className="text-muted-foreground text-sm">{note}</p>
              <Button disabled className="w-full">
                Download unavailable
              </Button>
            </div>
          ))}
        </div>
        <div className="panel mt-10 flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h2 className="font-display text-xl font-bold">The full platform runs in your browser</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Everything the desktop app will do is already available online — no installation
              needed.
            </p>
          </div>
          <Button asChild size="lg">
            <Link to="/check">Start Checking</Link>
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}
