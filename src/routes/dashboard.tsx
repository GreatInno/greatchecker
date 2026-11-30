import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download, LogOut, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PageHero } from "@/components/page-hero";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import {
  deleteMyAccount,
  getAccountOverview,
  getScan,
  listScans,
  removeScan,
  updateProfile,
} from "@/lib/account.functions";
import type { AnalysisResult } from "@/lib/analysis-types";
import { exportAiReport, exportPlagiarismReport } from "@/lib/export-pdf";
import { naira } from "@/lib/plans";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "My Dashboard — Great Media Checker" },
      {
        name: "description",
        content:
          "Track your similarity credits, AI credits, checked documents, reports and subscription in one place.",
      },
      { property: "og:title", content: "My Dashboard — Great Media Checker" },
      {
        property: "og:description",
        content: "Your documents, credits, reports and account settings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user, loading, signOut } = useAuth();
  const overviewFn = useServerFn(getAccountOverview);
  const scansFn = useServerFn(listScans);

  const { data: overview } = useQuery({
    queryKey: ["account"],
    queryFn: () => overviewFn({}),
    enabled: !!user,
  });
  const { data: scans } = useQuery({
    queryKey: ["scans"],
    queryFn: () => scansFn({}),
    enabled: !!user,
  });

  if (!loading && !user) {
    return (
      <AppShell>
        <PageHero title="Sign in to view your dashboard" />
        <div className="mx-auto max-w-3xl px-5 py-10">
          <Button asChild size="lg">
            <Link to="/auth">Login</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  const credits = overview?.credits;

  return (
    <AppShell>
      <PageHero
        eyebrow="Account"
        title={`Welcome${overview?.profile?.full_name ? `, ${overview.profile.full_name}` : ""}`}
        subtitle="Your credits, documents, reports and subscription."
      />

      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Metric label="Similarity credits" value={credits?.similarity_credits} />
          <Metric label="AI credits" value={credits?.ai_credits} />
          <Metric label="Combined credits" value={credits?.combined_credits} />
          <Metric label="Documents checked" value={overview?.totals.documents} />
          <Metric
            label="Words per document"
            value={credits?.max_words}
            hint="Limit on your current plan"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/check">Check a new document</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to="/pricing">Upgrade plan</Link>
          </Button>
          {overview?.roles.includes("admin") && (
            <Button asChild variant="ghost">
              <Link to="/admin">Admin dashboard</Link>
            </Button>
          )}
          <Button variant="ghost" onClick={() => void signOut()}>
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </Button>
        </div>

        <Tabs defaultValue="documents">
          <TabsList>
            <TabsTrigger value="documents">Documents & reports</TabsTrigger>
            <TabsTrigger value="usage">Usage</TabsTrigger>
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="documents" className="pt-6">
            <ScanList scans={scans ?? []} />
          </TabsContent>

          <TabsContent value="usage" className="pt-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Metric label="Similarity checks used" value={credits?.similarity_used} />
              <Metric label="AI checks used" value={credits?.ai_used} />
              <Metric label="Combined checks used" value={credits?.combined_used} />
              <Metric label="Similarity documents" value={overview?.totals.similarity} />
              <Metric label="AI documents" value={overview?.totals.ai} />
            </div>
          </TabsContent>

          <TabsContent value="subscription" className="pt-6">
            <div className="panel space-y-3 p-6 text-sm">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-display text-xl font-bold">
                  {overview?.subscription?.plan ?? "Free"}
                </span>
                <Badge variant="secondary">{overview?.subscription?.status ?? "active"}</Badge>
              </div>
              <p className="text-muted-foreground">
                Price: {naira(overview?.subscription?.price_ngn ?? 0)} · Payment status:{" "}
                {overview?.subscription?.payment_status ?? "n/a"}
              </p>
              <p className="text-muted-foreground">
                Renewal date: {overview?.subscription?.renewal_date ?? "—"}
              </p>
              <p className="text-muted-foreground text-xs">
                Online payment is not yet enabled on this account. To move to a paid plan, send us a
                message from the contact page and we will activate it for you.
              </p>
              <Button asChild variant="secondary" size="sm">
                <Link to="/contact">Contact us about a plan</Link>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="pt-6">
            <ProfileForm
              fullName={overview?.profile?.full_name ?? ""}
              email={overview?.profile?.email ?? user?.email ?? ""}
            />
            <div className="mt-8">
              <DangerZone />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}

function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value?: number | null | undefined;
  hint?: string | undefined;
}) {
  return (
    <div className="panel p-5">
      <p className="font-display text-2xl font-bold tabular-nums">
        {value === undefined || value === null ? "—" : value.toLocaleString()}
      </p>
      <p className="text-muted-foreground text-xs">{label}</p>
      {hint && <p className="text-muted-foreground mt-1 text-[11px]">{hint}</p>}
    </div>
  );
}

interface ScanRow {
  id: string;
  title: string;
  kind: string;
  status: string;
  word_count: number | null;
  created_at: string;
  ai_score: number | null;
  plagiarism_score: number | null;
}

function ScanList({ scans }: { scans: ScanRow[] }) {
  const queryClient = useQueryClient();
  const getOne = useServerFn(getScan);
  const del = useServerFn(removeScan);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function download(id: string, type: "ai" | "plag") {
    setBusyId(id);
    try {
      const row = (await getOne({ data: { id } })) as
        | { title: string; content: string | null; result: unknown }
        | null;
      if (!row?.result) throw new Error("This report is no longer available.");
      const result = row.result as AnalysisResult;
      const text = row.content ?? "";
      if (type === "ai") await exportAiReport(result, row.title, text);
      else await exportPlagiarismReport(result, row.title, text);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not build the report.");
    } finally {
      setBusyId(null);
    }
  }

  if (!scans.length) {
    return (
      <div className="panel p-8 text-center text-sm">
        <p className="text-muted-foreground">You have not checked any documents yet.</p>
        <Button asChild className="mt-4">
          <Link to="/check">Check your first document</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {scans.map((s) => (
        <div
          key={s.id}
          className="panel flex flex-wrap items-center justify-between gap-4 p-4 text-sm"
        >
          <div className="min-w-[220px]">
            <p className="font-medium">{s.title}</p>
            <p className="text-muted-foreground text-xs">
              {new Date(s.created_at).toLocaleString()} · {s.word_count ?? 0} words ·{" "}
              {s.kind === "ai" ? "AI check" : s.kind === "combined" ? "Combined check" : "Similarity check"}
            </p>
          </div>
          <div className="text-muted-foreground flex gap-4 text-xs">
            <span>AI {s.ai_score ?? 0}%</span>
            <span>Similarity {s.plagiarism_score ?? 0}%</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={busyId === s.id}
              onClick={() => void download(s.id, "ai")}
            >
              <Download className="mr-1 h-3 w-3" /> AI report
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={busyId === s.id}
              onClick={() => void download(s.id, "plag")}
            >
              <Download className="mr-1 h-3 w-3" /> Similarity report
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={async () => {
                await del({ data: { id: s.id } });
                queryClient.invalidateQueries({ queryKey: ["scans"] });
                queryClient.invalidateQueries({ queryKey: ["account"] });
                toast.success("Document removed.");
              }}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProfileForm({ fullName, email }: { fullName: string; email: string }) {
  const save = useServerFn(updateProfile);
  const queryClient = useQueryClient();
  const [name, setName] = useState(fullName);
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="panel max-w-lg space-y-4 p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          await save({ data: { full_name: name || fullName || "User", phone } });
          queryClient.invalidateQueries({ queryKey: ["account"] });
          toast.success("Profile updated.");
        } catch {
          toast.error("Could not update your profile.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="p-name">
          Full name
        </label>
        <Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="p-phone">
          Phone (optional)
        </label>
        <Input id="p-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="p-email">
          Email
        </label>
        <Input id="p-email" value={email} readOnly disabled />
      </div>
      <Button disabled={busy}>{busy ? "Saving…" : "Save changes"}</Button>
    </form>
  );
}

function DangerZone() {
  const del = useServerFn(deleteMyAccount);
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="panel max-w-lg space-y-3 border-destructive/40 p-6">
      <p className="font-display text-sm font-bold">Delete my account</p>
      <p className="text-muted-foreground text-xs leading-6">
        This permanently removes your profile, credit and subscription records, sharing-group
        memberships, and every document and report stored on the account — plus the sign-in itself.
        It cannot be undone. Type DELETE to confirm.
      </p>
      <Input
        value={confirmText}
        onChange={(e) => setConfirmText(e.target.value)}
        placeholder="Type DELETE"
        aria-label="Type DELETE to confirm account deletion"
      />
      <Button
        variant="destructive"
        disabled={busy || confirmText.trim().toUpperCase() !== "DELETE"}
        onClick={async () => {
          setBusy(true);
          try {
            await del({ data: undefined });
            toast.success("Your account and its data have been deleted.");
            await signOut();
            navigate({ to: "/" });
          } catch {
            toast.error("Could not delete the account right now. Please contact support.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Deleting…" : "Permanently delete my account"}
      </Button>
    </div>
  );
}
