import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";

import { PageHero } from "@/components/page-hero";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import {
  approveInstitutionEnquiry,
  declineInstitutionEnquiry,
  getAdminOverview,
} from "@/lib/admin.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administration — Great Media Checker" },
      {
        name: "description",
        content:
          "Internal administration view for Great Media Checker: accounts, subscriptions, documents, credits, institutions and enquiries.",
      },
      { property: "og:title", content: "Administration — Great Media Checker" },
      { property: "og:description", content: "Restricted administration area." },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user, loading } = useAuth();
  const overviewFn = useServerFn(getAdminOverview);
  const approveFn = useServerFn(approveInstitutionEnquiry);
  const declineFn = useServerFn(declineInstitutionEnquiry);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);

  const { data, error, isLoading } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: () => overviewFn({}),
    enabled: !!user,
    retry: false,
  });

  async function approve(id: string) {
    setBusy(id);
    try {
      const res = await approveFn({ data: { id } });
      toast.success(
        res.linked
          ? "Institution dashboard created and linked to the requester's account."
          : `Institution created. Ask ${res.email} to create an account with that email so the dashboard links automatically.`,
      );
      queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "That could not be approved.");
    } finally {
      setBusy(null);
    }
  }

  async function decline(id: string) {
    setBusy(id);
    try {
      await declineFn({ data: { id } });
      queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "That could not be updated.");
    } finally {
      setBusy(null);
    }
  }

  if (!loading && !user) {
    return (
      <SiteShell>
        <PageHero title="Sign in to continue" subtitle="This area is restricted." />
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
          title="Access denied"
          subtitle="This account does not have administrator permissions."
        />
        <div className="mx-auto max-w-3xl px-5 py-10">
          <Button asChild variant="secondary">
            <Link to="/dashboard">Back to my dashboard</Link>
          </Button>
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <PageHero
        eyebrow="Restricted"
        title="Administration"
        subtitle="Live platform figures. Every number here is read from the database, never estimated."
      />

      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10">
        {isLoading || !data ? (
          <p className="text-muted-foreground text-sm">Loading platform data…</p>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Accounts" value={data.users.total} hint={`${data.users.active} active`} />
              <Stat
                label="Subscriptions"
                value={data.subscriptions.active}
                hint={`${data.subscriptions.paid} paid · ${data.subscriptions.free} free`}
              />
              <Stat
                label="Documents checked"
                value={data.documents.total}
                hint={`${data.documents.similarity} similarity · ${data.documents.ai} AI`}
              />
              <Stat
                label="Institutions"
                value={data.institutions.length}
                hint={`${data.institutionEnquiries.length} pending enquiries`}
              />
            </div>

            <Tabs defaultValue="users">
              <TabsList>
                <TabsTrigger value="users">Accounts</TabsTrigger>
                <TabsTrigger value="credits">Credits</TabsTrigger>
                <TabsTrigger value="institutions">Institutions</TabsTrigger>
                <TabsTrigger value="enquiries">Enquiries</TabsTrigger>
              </TabsList>

              <TabsContent value="users" className="pt-5">
                <Panel title="Most recent accounts">
                  <Table
                    head={["Name", "Email", "Status", "Joined"]}
                    rows={data.users.list.map((u) => [
                      u.full_name ?? "—",
                      u.email ?? "—",
                      u.status ?? "—",
                      new Date(u.created_at).toLocaleDateString(),
                    ])}
                  />
                </Panel>
              </TabsContent>

              <TabsContent value="credits" className="pt-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Stat label="Similarity remaining" value={data.credits.similarityRemaining} />
                  <Stat label="Similarity used" value={data.credits.similarityUsed} />
                  <Stat label="AI remaining" value={data.credits.aiRemaining} />
                  <Stat label="AI used" value={data.credits.aiUsed} />
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <Stat label="Checks processing" value={data.documents.processing} />
                  <Stat label="Checks failed" value={data.documents.failed} />
                  <Stat label="Reports stored" value={data.documents.total} />
                </div>
              </TabsContent>

              <TabsContent value="institutions" className="pt-5">
                <Panel title="Registered institutions">
                  <Table
                    head={["Name", "Type", "Added"]}
                    rows={data.institutions.map((i) => [
                      i.name,
                      i.type ?? "—",
                      new Date(i.created_at).toLocaleDateString(),
                    ])}
                  />
                </Panel>
              </TabsContent>

              <TabsContent value="enquiries" className="space-y-6 pt-5">
                <Panel title="Institutional access requests">
                  {data.institutionEnquiries.length === 0 ? (
                    <p className="text-muted-foreground text-sm">Nothing yet.</p>
                  ) : (
                    <ul className="divide-border/50 divide-y">
                      {data.institutionEnquiries.map((e) => (
                        <li
                          key={e.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div className="text-sm">
                            <p className="font-medium">{e.institution_name}</p>
                            <p className="text-muted-foreground text-xs">
                              {e.contact_person} · {e.email} ·{" "}
                              {new Date(e.created_at).toLocaleDateString()} · {e.status}
                            </p>
                          </div>
                          {e.status === "approved" ? (
                            <span className="text-muted-foreground text-xs">
                              Dashboard created
                            </span>
                          ) : (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                disabled={busy === e.id}
                                onClick={() => approve(e.id)}
                              >
                                {busy === e.id ? "Working…" : "Approve & create dashboard"}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={busy === e.id}
                                onClick={() => decline(e.id)}
                              >
                                Decline
                              </Button>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </Panel>
                <Panel title="Contact messages">
                  <Table
                    head={["Category", "Name", "Email", "Subject", "Received"]}
                    rows={data.contactEnquiries.map((e) => [
                      e.category,
                      e.name,
                      e.email,
                      e.subject || "—",
                      new Date(e.created_at).toLocaleDateString(),
                    ])}
                  />
                </Panel>
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </SiteShell>
  );
}

function Stat({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="panel p-5">
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{label}</p>
      <p className="font-display mt-2 text-3xl font-bold">{value.toLocaleString()}</p>
      {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="panel p-5">
      <h2 className="font-display mb-4 text-base font-semibold">{title}</h2>
      {children}
    </div>
  );
}

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  if (rows.length === 0) return <p className="text-muted-foreground text-sm">Nothing yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-muted-foreground border-border/60 border-b text-xs uppercase">
          <tr>
            {head.map((h) => (
              <th key={h} className="py-2 pr-4 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-border/40 border-b last:border-0">
              {r.map((c, j) => (
                <td key={j} className="py-2 pr-4">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
