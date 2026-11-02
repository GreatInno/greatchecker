import { createFileRoute, Link } from "@tanstack/react-router";
import { Apple, Download as DownloadIcon, Monitor, Smartphone, Terminal, Tablet } from "lucide-react";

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
          "Download Great Media Checker for Windows, macOS and Linux. The desktop app securely opens the full platform; iOS and Android apps are in preparation.",
      },
      { property: "og:title", content: "Great Media Checker Apps" },
      {
        property: "og:description",
        content: "Get the Great Media Checker desktop app for Windows, macOS and Linux.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DownloadPage,
});

const HOSTED = {
  windows: "/__l5e/assets-v1/b47949ab-f599-40ed-91c3-11b554898919/GREAT-Media-Checker-Windows-x64.zip",
  macos: "/__l5e/assets-v1/9e302f7a-11e8-465f-b111-e4049f3a5775/GREAT-Media-Checker-macOS-Apple-Silicon.zip",
  linux: "/__l5e/assets-v1/fcaad204-3f1a-4dee-9996-a85898cca39e/GREAT-Media-Checker-Linux-x64.tar.gz",
};

const DESKTOP = [
  {
    icon: Monitor,
    os: "Windows",
    note: "Windows 10 and 11, 64-bit",
    href: HOSTED.windows,
    file: "Windows ZIP",
  },
  {
    icon: Apple,
    os: "macOS",
    note: "Apple silicon, macOS 12 and later",
    href: HOSTED.macos,
    file: "macOS ZIP",
  },
  {
    icon: Terminal,
    os: "Linux",
    note: "64-bit archive for modern Linux distributions",
    href: HOSTED.linux,
    file: "Linux archive",
  },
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

function DownloadPage() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Apps"
        title="Great Media Checker for desktop and mobile"
        subtitle="Choose the desktop edition for your computer. The desktop app securely opens your Great Media Checker account; an internet connection is required. Mobile apps are not yet released."
      />
      <div className="mx-auto max-w-6xl px-5 py-12">
        <h2 className="font-display mb-4 text-xl font-bold">Desktop</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {DESKTOP.map(({ icon: Icon, os, note, href, file }) => (
            <Card key={os} Icon={Icon} os={os} note={note} href={href} file={file} />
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
  href,
  file,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  os: string;
  note: string;
  href?: string;
  file?: string;
}) {
  return (
    <div className="panel space-y-3 p-6">
      <Icon className="text-primary h-6 w-6" />
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-display text-lg font-bold">{os}</h3>
        <Badge variant="secondary">{href ? "Available" : "In preparation"}</Badge>
      </div>
      <p className="text-muted-foreground text-sm">{note}</p>
      {href ? (
        <Button asChild className="w-full" aria-label={`Download GREAT Media Checker for ${os}`}>
          <a href={href} download>
            <DownloadIcon aria-hidden="true" className="mr-2 h-4 w-4" />
            Download {file}
          </a>
        </Button>
      ) : (
        <Button disabled className="w-full">
          Coming soon
        </Button>
      )}
    </div>
  );
}
