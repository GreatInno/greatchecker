import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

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

export const approveInstitutionEnquiry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid() }).parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: enq, error: enqError } = await supabaseAdmin
      .from("institution_enquiries")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (enqError) throw new Error(enqError.message);
    if (!enq) throw new Error("That request no longer exists.");

    const { data: inst, error: instError } = await supabaseAdmin
      .from("institutions")
      .insert({ name: enq.institution_name, type: enq.institution_type })
      .select("id")
      .single();
    if (instError) throw new Error(instError.message);

    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("email", enq.email)
      .maybeSingle();

    if (profile) {
      await supabaseAdmin.from("profiles").update({ institution_id: inst.id }).eq("id", profile.id);
      await supabaseAdmin.from("institutions").update({ admin_user_id: profile.id }).eq("id", inst.id);
      await supabaseAdmin
        .from("user_roles")
        .upsert({ user_id: profile.id, role: "institution_admin" }, { onConflict: "user_id,role" });
    }

    await supabaseAdmin
      .from("institution_enquiries")
      .update({ status: "approved" })
      .eq("id", enq.id);

    return { ok: true, linked: !!profile, email: enq.email };
  });

export const declineInstitutionEnquiry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid() }).parse(i))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin
      .from("institution_enquiries")
      .update({ status: "declined" })
      .eq("id", data.id);
    return { ok: true };
  });
