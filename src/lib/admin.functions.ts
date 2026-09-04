import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(sb: any, uid: string) {
  const { data } = await sb.from("user_roles").select("role").eq("user_id", uid);
  const roles = (data ?? []).map((r: { role: string }) => r.role);
  if (!roles.includes("admin")) throw new Error("Administrator access required.");
}

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [profiles, credits, subs, scans, institutions, instEnq, contactEnq] = await Promise.all([
      supabaseAdmin.from("profiles").select("id,full_name,email,status,created_at").order("created_at", { ascending: false }),
      supabaseAdmin.from("credits").select("similarity_credits,ai_credits,similarity_used,ai_used"),
      supabaseAdmin.from("subscriptions").select("plan,status"),
      supabaseAdmin.from("scans").select("id,kind,status,created_at,word_count").order("created_at", { ascending: false }).limit(500),
      supabaseAdmin.from("institutions").select("id,name,type,created_at"),
      supabaseAdmin.from("institution_enquiries").select("*").order("created_at", { ascending: false }).limit(50),
      supabaseAdmin.from("contact_enquiries").select("*").order("created_at", { ascending: false }).limit(50),
    ]);

    const c = credits.data ?? [];
    const s = scans.data ?? [];
    const subRows = subs.data ?? [];
    return {
      users: {
        total: profiles.data?.length ?? 0,
        active: (profiles.data ?? []).filter((p) => p.status === "active").length,
        suspended: (profiles.data ?? []).filter((p) => p.status !== "active").length,
        list: (profiles.data ?? []).slice(0, 25),
      },
      subscriptions: {
        free: subRows.filter((r) => r.plan === "Free").length,
        paid: subRows.filter((r) => r.plan !== "Free").length,
        active: subRows.filter((r) => r.status === "active").length,
        expired: subRows.filter((r) => r.status !== "active").length,
      },
      documents: {
        total: s.length,
        similarity: s.filter((r) => r.kind === "similarity").length,
        ai: s.filter((r) => r.kind === "ai").length,
        processing: s.filter((r) => r.status === "processing").length,
        failed: s.filter((r) => r.status === "failed").length,
      },
      credits: {
        similarityRemaining: c.reduce((a, r) => a + r.similarity_credits, 0),
        aiRemaining: c.reduce((a, r) => a + r.ai_credits, 0),
        similarityUsed: c.reduce((a, r) => a + r.similarity_used, 0),
        aiUsed: c.reduce((a, r) => a + r.ai_used, 0),
      },
      institutions: institutions.data ?? [],
      institutionEnquiries: instEnq.data ?? [],
      contactEnquiries: contactEnq.data ?? [],
    };
  });
