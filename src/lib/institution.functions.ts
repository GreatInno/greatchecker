import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getInstitutionOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = context.supabase;
    const uid = context.userId;

    const { data: roleRows } = await sb.from("user_roles").select("role").eq("user_id", uid);
    const roles = (roleRows ?? []).map((r) => r.role as string);
    if (!roles.includes("institution_admin") && !roles.includes("admin")) {
      throw new Error("Institution administrator access required.");
    }

    const { data: profile } = await sb
      .from("profiles")
      .select("institution_id")
      .eq("id", uid)
      .maybeSingle();

    const institutionId = profile?.institution_id ?? null;
    if (!institutionId) {
      return { institution: null, members: [], scans: [] };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [institution, members] = await Promise.all([
      supabaseAdmin.from("institutions").select("*").eq("id", institutionId).maybeSingle(),
      supabaseAdmin
        .from("profiles")
        .select("id,full_name,email,status,created_at")
        .eq("institution_id", institutionId)
        .order("created_at", { ascending: false }),
    ]);

    const memberIds = (members.data ?? []).map((m) => m.id);
    const scans = memberIds.length
      ? await supabaseAdmin
          .from("scans")
          .select("id,title,kind,status,created_at,word_count,ai_score,plagiarism_score")
          .in("user_id", memberIds)
          .order("created_at", { ascending: false })
          .limit(100)
      : { data: [] };

    return {
      institution: institution.data ?? null,
      members: members.data ?? [],
      scans: scans.data ?? [],
    };
  });
