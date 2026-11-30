import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import type { AnalysisResult } from "./analysis-types";

export interface SharedPool {
  id: string;
  name: string;
  plan_id: string;
  category: string;
  seats: number;
  ai_credits: number;
  plagiarism_credits: number;
  combined_credits: number;
  ai_used: number;
  plagiarism_used: number;
  combined_used: number;
  isOwner: boolean;
  members: { id: string; email: string; status: string }[];
}

export interface AccountOverview {
  profile: { full_name: string | null; email: string | null; status: string } | null;
  credits: {
    similarity_credits: number;
    ai_credits: number;
    combined_credits: number;
    similarity_used: number;
    ai_used: number;
    combined_used: number;
    max_words: number;
    period_start: string;
  } | null;
  subscription: {
    plan: string;
    plan_id: string;
    category: string;
    billing: string;
    status: string;
    price_ngn: number;
    renewal_date: string | null;
    payment_status: string;
  } | null;
  group: SharedPool | null;
  roles: string[];
  totals: { documents: number; similarity: number; ai: number; combined: number };
  recent: {
    id: string;
    title: string;
    kind: string;
    status: string;
    created_at: string;
    ai_score: number | null;
    plagiarism_score: number | null;
  }[];
}

export const getAccountOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AccountOverview> => {
    const sb = context.supabase;
    const uid = context.userId;
    const [profile, creditsRow, subscription, roles, scans] = await Promise.all([
      sb.from("profiles").select("full_name,email,status").eq("id", uid).maybeSingle(),
      sb.from("credits").select("*").eq("user_id", uid).maybeSingle(),
      sb
        .from("subscriptions")
        .select("plan,plan_id,category,billing,status,price_ngn,renewal_date,payment_status")
        .eq("user_id", uid)
        .maybeSingle(),
      sb.from("user_roles").select("role").eq("user_id", uid),
      sb
        .from("scans")
        .select("id,title,kind,status,created_at,ai_score,plagiarism_score")
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { ensureCreditCycle, findSharedGroup } = await import("./billing.server");

    let credits = creditsRow.data as any;
    if (credits) {
      credits = await ensureCreditCycle(
        supabaseAdmin,
        uid,
        credits,
        subscription.data?.plan_id ?? "free",
      );
    }

    const group = await findSharedGroup(supabaseAdmin, uid);
    let pool: SharedPool | null = null;
    if (group) {
      const { data: members } = await supabaseAdmin
        .from("sharing_group_members")
        .select("id,email,status")
        .eq("group_id", group.id)
        .order("created_at");
      pool = {
        id: group.id,
        name: group.name,
        plan_id: group.plan_id,
        category: group.category,
        seats: group.seats,
        ai_credits: group.ai_credits,
        plagiarism_credits: group.plagiarism_credits,
        combined_credits: group.combined_credits,
        ai_used: group.ai_used,
        plagiarism_used: group.plagiarism_used,
        combined_used: group.combined_used,
        isOwner: group.owner_user_id === uid,
        members: members ?? [],
      };
    }

    const all = scans.data ?? [];
    return {
      profile: profile.data ?? null,
      credits: credits ?? null,
      subscription: (subscription.data as AccountOverview["subscription"]) ?? null,
      group: pool,
      roles: (roles.data ?? []).map((r) => r.role as string),
      totals: {
        documents: all.length,
        similarity: all.filter((s) => s.kind === "similarity").length,
        ai: all.filter((s) => s.kind === "ai").length,
        combined: all.filter((s) => s.kind === "combined").length,
      },
      recent: all.slice(0, 8),
    };
  });

export const listScans = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("scans")
      .select("id,title,kind,status,word_count,created_at,ai_score,plagiarism_score")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getScan = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid() }).parse(i))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("scans")
      .select("*")
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return row;
  });

export const removeScan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid() }).parse(i))
  .handler(async ({ context, data }) => {
    await context.supabase
      .from("scans")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    return { ok: true };
  });

const RunInput = z.object({
  text: z.string().min(40, "Add at least 40 characters to analyse."),
  title: z.string().min(1),
  kind: z.enum(["similarity", "ai", "combined"]),
});

export interface RunCheckResult {
  scanId: string;
  result: AnalysisResult;
  credits: { similarity_credits: number; ai_credits: number; combined_credits: number };
}

export const runCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => RunInput.parse(i))
  .handler(async ({ context, data }): Promise<RunCheckResult> => {
    const sb = context.supabase;
    const uid = context.userId;

    const { data: credits } = await sb
      .from("credits")
      .select("similarity_credits,ai_credits,combined_credits,similarity_used,ai_used,combined_used,max_words")
      .eq("user_id", uid)
      .maybeSingle();
    if (!credits) throw new Error("Your account has no credit record yet. Contact support.");

    const words = data.text.trim().split(/\s+/).filter(Boolean).length;
    if (words > credits.max_words)
      throw new Error(
        `This document is ${words} words. Your plan allows ${credits.max_words} words per check — upgrade your plan for larger documents.`,
      );

    const isAi = data.kind === "ai";
    const isCombined = data.kind === "combined";
    const balance = isAi ? credits.ai_credits : isCombined ? credits.combined_credits : credits.similarity_credits;
    if (balance < 1)
      throw new Error(
        isAi
          ? "You have no AI credits left. Top up or upgrade your plan."
          : isCombined
            ? "You have no combined AI + similarity credits left. Top up or upgrade your plan."
            : "You have no similarity credits left. Top up or upgrade your plan.",
      );

    const { analyzeWithAi, heuristicAnalysis } = await import("./analysis.server");
    let result: AnalysisResult;
    try {
      result = await analyzeWithAi(data.text);
    } catch (error) {
      console.error(error);
      result = heuristicAnalysis(data.text);
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const next = {
      similarity_credits: !isAi && !isCombined ? credits.similarity_credits - 1 : credits.similarity_credits,
      ai_credits: isAi ? credits.ai_credits - 1 : credits.ai_credits,
      combined_credits: isCombined ? credits.combined_credits - 1 : credits.combined_credits,
      similarity_used: !isAi && !isCombined ? credits.similarity_used + 1 : credits.similarity_used,
      ai_used: isAi ? credits.ai_used + 1 : credits.ai_used,
      combined_used: isCombined ? credits.combined_used + 1 : credits.combined_used,
      updated_at: new Date().toISOString(),
    };
    await supabaseAdmin.from("credits").update(next).eq("user_id", uid);

    const { data: inserted, error } = await sb
      .from("scans")
      .insert({
        user_id: uid,
        title: data.title,
        kind: data.kind,
        status: "completed",
        word_count: result.wordCount || words,
        ai_score: result.aiScore,
        plagiarism_score: result.plagiarismScore,
        content: data.text,
        result: result as unknown as Json,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);

    return {
      scanId: inserted.id,
      result,
      credits: {
        similarity_credits: next.similarity_credits,
        ai_credits: next.ai_credits,
        combined_credits: next.combined_credits,
      },
    };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) =>
    z.object({ full_name: z.string().min(1), phone: z.string().optional().default("") }).parse(i),
  )
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({ full_name: data.full_name, phone: data.phone, updated_at: new Date().toISOString() })
      .eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// Right-to-erasure: the signed-in user wipes every record held about them and
// the sign-in itself. The caller is already verified by requireSupabaseAuth;
// the privileged client is loaded only here, inside the handler.
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const uid = context.userId;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    await context.supabase.from("scans").delete().eq("user_id", uid);
    await supabaseAdmin.from("scans").delete().eq("user_id", uid);
    await supabaseAdmin.from("credits").delete().eq("user_id", uid);
    await supabaseAdmin.from("subscriptions").delete().eq("user_id", uid);
    await supabaseAdmin.from("user_roles").delete().eq("user_id", uid);
    await supabaseAdmin.from("profiles").delete().eq("id", uid);
    await supabaseAdmin.from("sharing_group_members").delete().eq("user_id", uid);

    const { data: owned } = await supabaseAdmin
      .from("sharing_groups")
      .select("id")
      .eq("owner_user_id", uid);
    for (const group of owned ?? []) {
      await supabaseAdmin.from("sharing_group_members").delete().eq("group_id", group.id);
      await supabaseAdmin.from("sharing_groups").delete().eq("id", group.id);
    }

    // Keep the institution record, just detach the admin link.
    await supabaseAdmin
      .from("institutions")
      .update({ admin_user_id: null })
      .eq("admin_user_id", uid);

    const { error } = await supabaseAdmin.auth.admin.deleteUser(uid);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
