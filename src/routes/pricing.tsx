import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PLANS, naira } from "@/lib/plans";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — Great Media Checker Plans & Credits" },
      {
        name: "description",
        content:
          "Free, Starter, Standard, Professional, Professional Plus, Mega Plus, Team and Team Plus plans, each with separate similarity credits and AI credits.",
      },
      { property: "og:title", content: "Great Media Checker Pricing" },
      {
        property: "og:description",
        content: "Plans with separate similarity and AI credit balances and clear document limits.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Pricing,
});

function Pricing() {
  return (
    <SiteShell>
      <PageHero
        eyebrow="Pricing"
        title="Plans with separate similarity and AI credits"
        subtitle="One similarity credit covers one similarity check. One AI credit covers one AI check. Each plan also sets the largest document you can submit in a single check."
      />
      <div className="mx-auto grid max-w-6xl gap-5 px-5 py-12 md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`panel flex flex-col gap-4 p-5 ${plan.popular ? "border-primary" : ""}`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">{plan.name}</h2>
              {plan.popular && <Badge>Popular</Badge>}
            </div>
            <p className="text-muted-foreground text-xs">{plan.audience}</p>
            <p className="font-display text-2xl font-bold">
              {naira(plan.priceNgn)}
              {plan.priceNgn > 0 && (
                <span className="text-muted-foreground text-xs font-normal"> /month</span>
              )}
            </p>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="border-border/70 rounded-lg border p-2">
                <p className="font-display text-base font-bold tabular-nums">{plan.plagiarism}</p>
                <p className="text-muted-foreground text-[11px]">plagiarism credits</p>
              </div>
              <div className="border-border/70 rounded-lg border p-2">
                <p className="font-display text-base font-bold tabular-nums">{plan.ai}</p>
                <p className="text-muted-foreground text-[11px]">AI credits</p>
              </div>
            </div>
            <p className="text-muted-foreground text-xs">
              {plan.maxWords > 0
                ? `Up to ${plan.maxWords.toLocaleString()} words per document`
                : "No platform-imposed word limit*"}
            </p>
            <ul className="flex-1 space-y-1.5">
              {plan.features.map((f) => (
                <li key={f} className="flex gap-2 text-xs leading-5">
                  <Check className="text-primary mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button asChild variant={plan.popular ? "default" : "secondary"} className="w-full">
              <Link to="/auth">{plan.priceNgn === 0 ? "Start free" : "Choose plan"}</Link>
            </Button>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-12">
        <div className="panel flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h2 className="font-display text-xl font-bold">Need an institutional agreement?</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Schools, faculties and organisations can run a shared credit pool with administrator
              oversight and invoiced billing.
            </p>
          </div>
          <Button asChild size="lg">
            <Link to="/institutional-access">Request institutional access</Link>
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}
