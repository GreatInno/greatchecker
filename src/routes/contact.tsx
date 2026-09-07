import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";

import { PageHero } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BRAND, CONTACTS } from "@/lib/brand";
import { submitContactEnquiry } from "@/lib/platform.functions";

const CATEGORIES = [
  "General enquiry",
  "Technical support",
  "Billing and credits",
  "Institutional access",
  "Report an issue",
];

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Great Media Checker" },
      {
        name: "description",
        content:
          "Send a message to the Great Media Checker team about support, billing, credits or institutional access.",
      },
      { property: "og:title", content: "Contact — Great Media Checker" },
      {
        property: "og:description",
        content: "Questions about checks, credits or institutional accounts? Write to us.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const submit = useServerFn(submitContactEnquiry);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await submit({
        data: {
          category: String(f.get("category")),
          name: String(f.get("name")),
          email: String(f.get("email")),
          subject: String(f.get("subject") ?? ""),
          message: String(f.get("message")),
        },
      });
      setSent(true);
      toast.success("Message sent. We will reply by email.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send your message.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteShell>
      <PageHero
        eyebrow="Contact"
        title="Talk to the team"
        subtitle="Use the form and we will reply to the email address you give us. It is the fastest way to reach us."
      />

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-5 text-sm leading-7">
          <div className="panel space-y-2 p-5">
            <h2 className="font-display text-base font-semibold">What to expect</h2>
            <p className="text-muted-foreground">
              Support requests are answered in the order they arrive, on working days. Include your
              account email and, where relevant, the name of the document you checked.
            </p>
          </div>
          {CONTACTS.length > 0 && (
            <div className="panel space-y-2 p-5">
              <h2 className="font-display text-base font-semibold">Other channels</h2>
              <ul className="text-muted-foreground space-y-1">
                {CONTACTS.map((c) => (
                  <li key={c.label}>
                    <span className="text-foreground font-medium">{c.label}:</span> {c.value}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="panel space-y-2 p-5">
            <h2 className="font-display text-base font-semibold">Independence</h2>
            <p className="text-muted-foreground">{BRAND.independence}</p>
          </div>
        </div>

        {sent ? (
          <div className="panel p-8">
            <h2 className="font-display text-xl font-bold">Message received</h2>
            <p className="text-muted-foreground mt-2 text-sm leading-7">
              Thank you for writing to us. We have recorded your message and will reply to the email
              address you provided.
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="panel grid gap-4 p-6 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="category">Reason for contact</Label>
              <select
                id="category"
                name="category"
                required
                defaultValue={CATEGORIES[0]}
                className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Your name</Label>
              <Input id="name" name="name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" name="subject" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" name="message" required className="min-h-[150px]" />
            </div>
            <div className="sm:col-span-2">
              <Button disabled={busy} size="lg">
                {busy ? "Sending…" : "Send message"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </SiteShell>
  );
}
