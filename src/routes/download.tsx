import { createFileRoute, Link } from "@tanstack/react-router";
import { Apple, Monitor, Smartphone, Terminal, Tablet } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/download")({
  head: () => ({
    meta: [
      { title: "Download Software — Great Media Checker Apps" },
      {
        name: "description",
        content:
          "Great Media Checker desktop apps for Windows, macOS and Linux and mobile apps for iOS and Android are in preparation. The full platform runs in your browser today.",
      },
      { property: "og:title", content: "Great Media Checker Apps" },
      {
        property: "og:description",
        content: "Windows, macOS, Linux, iOS and Android apps — in preparation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Download,
});

const DESKTOP = [
  { icon: Monitor, os: "Windows", note: "Windows 10 and 11, 64-bit" },
  { icon: Apple, os: "macOS", note: "macOS 12 Monterey and later" },
  { icon: Terminal, os: "Linux", note: "Debian, Ubuntu and Fedora" },
];

const MOBILE = [
  {
    icon: Apple,
    os: "iOS — App Store",
    note: "iPhone and iPad, iOS 16 and later",
  },
  {
    icon: Smartphone,
    os: "Android — Google Play",
    note: "Android 10 and later",
  },
];

function Download() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Apps"
        title="Great Media Checker for desktop and mobile"
        subtitle="Our installable apps are still being built. We will not publish a download button that leads nowhere, so each one stays marked as in preparation until the real release is ready. Everything the apps will do already works in your browser."
      />
      <div className="mx-auto max-w-6xl px-5 py-12">
        <h2 className="font-display mb-4 text-xl font-bold">Desktop</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {DESKTOP.map(({ icon: Icon, os, note }) => (
            <Card key={os} Icon={Icon} os={os} note={note} />
          ))}
        </div>

        <h2 className="font-display mt-12 mb-4 text-xl font-bold">Mobile</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {MOBILE.map(({ icon: Icon, os, note }) => (
            <Card key={os} Icon={Icon} os={os} note={note} />
          ))}
        </div>

        <div className="panel mt-12 flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h2 className="font-display flex items-center gap-2 text-xl font-bold">
              <Tablet className="text-primary h-5 w-5" />
              The full platform runs in your browser
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              It works on phones, tablets and computers today — no installation needed.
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

function Card({
  Icon,
  os,
  note,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  os: string;
  note: string;
}) {
  return (
    <div className="panel space-y-3 p-6">
      <Icon className="text-primary h-6 w-6" />
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-display text-lg font-bold">{os}</h3>
        <Badge variant="secondary">In preparation</Badge>
      </div>
      <p className="text-muted-foreground text-sm">{note}</p>
      <Button disabled className="w-full">
        Coming soon
      </Button>
    </div>
  );
}
