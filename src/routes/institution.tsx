import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { PageHero } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { getInstitutionOverview } from "@/lib/institution.functions";

export const Route = createFileRoute("/institution")({
  head: () => ({
    meta: [
      { title: "Institution Dashboard — Great Media Checker" },
      {
        name: "description",
        content:
          "Institution administrators can see their members, submitted documents and shared credit usage in one place.",
      },
      { property: "og:title", content: "Institution Dashboard — Great Media Checker" },
      {
        property: "og:description",
        content: "Members, documents and shared credits for your institution.",
      },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InstitutionPage,
});

function InstitutionPage() {
  const { user, loading } = useAuth();
  const overviewFn = useServerFn(getInstitutionOverview);
  const { data, error, isLoading } = useQuery({
    queryKey: ["institution-overview"],
    queryFn: () => overviewFn({}),
    enabled: !!user,
    retry: false,
  });

  if (!loading && !user) {
    return (
      <SiteShell>
        <PageHero title="Sign in to continue" subtitle="This area is for institution accounts." />
        <div className="mx-auto max-w-3xl px-5 py-10">
          <Button asChild size="lg">
            <Link to="/auth">Login</Link>
          </Button>
        </div>
      </SiteShell>
    );
  }

  if (error) {
    return (
      <SiteShell>
        <PageHero
          title="Not an institution account"
          subtitle="This page opens once your institutional access request has been approved."
        />
        <div className="mx-auto max-w-3xl px-5 py-10">
          <Button asChild>
            <Link to="/institutional-access">Request institutional access</Link>
          </Button>
        </div>
      </SiteShell>
    );
  }

  const inst = data?.institution;
  const members = data?.members ?? [];
  const scans = data?.scans ?? [];

  return (
    <SiteShell>
      <PageHero
        eyebrow="Institution"
        title={inst?.name ?? "Institution dashboard"}
        subtitle="Members, submitted documents and shared credit usage for your institution."
      />
      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10">
        {isLoading && <p className="text-muted-foreground text-sm">Loading…</p>}

        {!isLoading && !inst && (
          <div className="panel p-6">
            <p className="text-sm leading-6">
              Your account is marked as an institution administrator, but no institution is linked
              yet. Our team completes the link once your request is approved.
            </p>
          </div>
        )}

        {inst && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card label="Plan" value={inst.plan} />
              <Card label="Members" value={String(members.length)} />
              <Card
                label="Similarity credits left"
                value={String(inst.similarity_credits_purchased - inst.similarity_credits_used)}
              />
              <Card
                label="AI credits left"
                value={String(inst.ai_credits_purchased - inst.ai_credits_used)}
              />
            </div>

            <section className="panel p-6">
              <h2 className="font-display mb-4 text-base font-semibold">Members</h2>
              {members.length === 0 ? (
                <p className="text-muted-foreground text-sm">No members linked yet.</p>
              ) : (
                <ul className="divide-border/50 divide-y text-sm">
                  {members.map((m) => (
                    <li key={m.id} className="flex flex-wrap justify-between gap-2 py-2">
                      <span>{m.full_name || m.email}</span>
                      <span className="text-muted-foreground text-xs">{m.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel p-6">
              <h2 className="font-display mb-4 text-base font-semibold">Recent documents</h2>
              {scans.length === 0 ? (
                <p className="text-muted-foreground text-sm">No documents submitted yet.</p>
              ) : (
                <ul className="divide-border/50 divide-y text-sm">
                  {scans.map((s) => (
                    <li key={s.id} className="flex flex-wrap justify-between gap-2 py-2">
                      <span>{s.title}</span>
                      <span className="text-muted-foreground text-xs">
                        {s.kind} · {new Date(s.created_at).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </SiteShell>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel p-5">
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
      <p className="font-display mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}
