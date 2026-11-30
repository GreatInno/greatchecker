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
          "Affordable plans for AI writing-pattern reviews, local repeated-text reviews and combined document review.",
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
        title="Straightforward plans for document review"
        subtitle="Choose AI writing-pattern reviews, local repeated-text reviews, or both. Credits are shown clearly, and paid plans are activated manually while online checkout is being prepared."
      />
      <div className="mx-auto max-w-6xl px-5 pt-8">
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm leading-6 text-muted-foreground">
          Current checks run locally without a third-party API. Similarity review identifies repeated passages inside the submitted document; it does not search the internet or academic repositories. AI results are writing-pattern indicators, not proof of AI authorship. External source matching will be offered only when a verified source provider is integrated.
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-5 px-5 py-12 md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`panel flex flex-col gap-4 p-5 ${plan.popular ? "border-primary" : ""}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div><p className="text-muted-foreground mb-1 text-[10px] font-semibold uppercase tracking-wider">{plan.category.replaceAll("_", " ")}</p><h2 className="font-display text-lg font-bold">{plan.name}</h2></div>
              {plan.popular && <Badge>Popular</Badge>}
            </div>
            <p className="text-muted-foreground text-xs">{plan.audience}</p>
            <p className="font-display text-2xl font-bold">
              {naira(plan.priceNgn)}
              {plan.priceNgn > 0 && (
                <span className="text-muted-foreground text-xs font-normal">{plan.billing === "monthly" ? " /month" : " · one-time"}</span>
              )}
            </p>
            <div className={`grid ${plan.combined > 0 ? "grid-cols-3" : "grid-cols-2"} gap-2 text-center`}>
              <div className="border-border/70 rounded-lg border p-2">
                <p className="font-display text-base font-bold tabular-nums">{plan.plagiarism}</p>
                <p className="text-muted-foreground text-[11px]">similarity credits</p>
              </div>
              <div className="border-border/70 rounded-lg border p-2">
                <p className="font-display text-base font-bold tabular-nums">{plan.ai}</p>
                <p className="text-muted-foreground text-[11px]">AI review credits</p>
              </div>
              {plan.combined > 0 && <div className="border-border/70 rounded-lg border p-2"><p className="font-display text-base font-bold tabular-nums">{plan.combined}</p><p className="text-muted-foreground text-[11px]">combined credits</p></div>}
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
              <Link to={plan.priceNgn === 0 ? "/auth" : "/contact"}>{plan.priceNgn === 0 ? "Start free" : "Contact to activate"}</Link>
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
