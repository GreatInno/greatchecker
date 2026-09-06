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
import { submitInstitutionEnquiry } from "@/lib/platform.functions";

const SERVICES = [
  "Similarity checking",
  "AI content detection",
  "Shared credit pool",
  "Administrator dashboard",
  "Staff training",
];

export const Route = createFileRoute("/institutional-access")({
  head: () => ({
    meta: [
      { title: "Institutional Access — Great Media Checker" },
      {
        name: "description",
        content:
          "Schools, universities, departments and publishers can request institutional access with shared credit pools and an administrator dashboard.",
      },
      { property: "og:title", content: "Institutional Access — Great Media Checker" },
      {
        property: "og:description",
        content: "Request a shared account for your institution or department.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InstitutionalAccess,
});

function InstitutionalAccess() {
  const submit = useServerFn(submitInstitutionEnquiry);
  const [services, setServices] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await submit({
        data: {
          institution_name: String(f.get("institution_name")),
          institution_type: String(f.get("institution_type")),
          user_count: String(f.get("user_count") ?? ""),
          expected_submissions: String(f.get("expected_submissions") ?? ""),
          contact_person: String(f.get("contact_person")),
          email: String(f.get("email")),
          phone: String(f.get("phone") ?? ""),
          department: String(f.get("department") ?? ""),
          services,
          requirements: String(f.get("requirements") ?? ""),
        },
      });
      setSent(true);
      toast.success("Request received. We will reply by email.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not submit your request.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteShell>
      <PageHero
        eyebrow="For institutions"
        title="Institutional access"
        subtitle="Run similarity and AI-content checks across a department, faculty, school or publishing team, with one shared credit pool and an administrator view of usage."
      />

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-5 text-sm leading-7">
          <div className="panel space-y-2 p-5">
            <h2 className="font-display text-base font-semibold">What institutions get</h2>
            <ul className="text-muted-foreground ml-5 list-disc space-y-1">
              <li>A shared pool of similarity credits and AI credits</li>
              <li>Accounts for staff, with usage visible to an administrator</li>
              <li>Higher per-document word limits</li>
              <li>Downloadable reports for records and appeals</li>
              <li>Onboarding support for your team</li>
            </ul>
          </div>
          <div className="panel space-y-2 p-5">
            <h2 className="font-display text-base font-semibold">How it works</h2>
            <p className="text-muted-foreground">
              Send the request form and we will reply with a written proposal covering credit
              volumes, pricing in naira and the administrator setup. Nothing is charged until you
              approve it.
            </p>
          </div>
        </div>

        {sent ? (
          <div className="panel p-8">
            <h2 className="font-display text-xl font-bold">Request received</h2>
            <p className="text-muted-foreground mt-2 text-sm leading-7">
              Thank you. Your institutional access request has been recorded and we will respond to
              the email address you provided.
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="panel grid gap-4 p-6 sm:grid-cols-2">
            <Text name="institution_name" label="Institution name" required />
            <Text name="institution_type" label="Type (university, school, publisher…)" required />
            <Text name="department" label="Department (optional)" />
            <Text name="user_count" label="Approximate number of users" />
            <Text name="expected_submissions" label="Expected documents per month" />
            <Text name="contact_person" label="Contact person" required />
            <Text name="email" label="Work email" type="email" required />
            <Text name="phone" label="Phone (optional)" />

            <div className="space-y-2 sm:col-span-2">
              <span className="text-sm font-medium">Services you need</span>
              <div className="flex flex-wrap gap-2">
                {SERVICES.map((s) => {
                  const on = services.includes(s);
                  return (
                    <button
                      type="button"
                      key={s}
                      onClick={() =>
                        setServices((v) => (on ? v.filter((x) => x !== s) : [...v, s]))
                      }
                      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                        on ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="requirements">Anything else we should know</Label>
              <Textarea id="requirements" name="requirements" className="min-h-[110px]" />
            </div>

            <div className="sm:col-span-2">
              <Button disabled={busy} size="lg">
                {busy ? "Sending…" : "Request institutional access"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </SiteShell>
  );
}

function Text({
  name,
  label,
  type = "text",
  required,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} required={required} />
    </div>
  );
}
