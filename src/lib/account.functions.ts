import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import type { AnalysisResult } from "./analysis-types";

export interface AccountOverview {
  profile: { full_name: string | null; email: string | null; status: string } | null;
  credits: {
    similarity_credits: number;
    ai_credits: number;
    similarity_used: number;
    ai_used: number;
    max_words: number;
  } | null;
  subscription: {
    plan: string;
    status: string;
    price_ngn: number;
    renewal_date: string | null;
    payment_status: string;
  } | null;
  roles: string[];
  totals: { documents: number; similarity: number; ai: number };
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
    const [profile, credits, subscription, roles, scans] = await Promise.all([
      sb.from("profiles").select("full_name,email,status").eq("id", uid).maybeSingle(),
      sb
        .from("credits")
        .select("similarity_credits,ai_credits,similarity_used,ai_used,max_words")
        .eq("user_id", uid)
        .maybeSingle(),
      sb
        .from("subscriptions")
        .select("plan,status,price_ngn,renewal_date,payment_status")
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

    const all = scans.data ?? [];
    return {
      profile: profile.data ?? null,
      credits: credits.data ?? null,
      subscription: subscription.data ?? null,
      roles: (roles.data ?? []).map((r) => r.role as string),
      totals: {
        documents: all.length,
        similarity: all.filter((s) => s.kind === "similarity").length,
        ai: all.filter((s) => s.kind === "ai").length,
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
  kind: z.enum(["similarity", "ai"]),
});

export interface RunCheckResult {
  scanId: string;
  result: AnalysisResult;
  credits: { similarity_credits: number; ai_credits: number };
}

export const runCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => RunInput.parse(i))
  .handler(async ({ context, data }): Promise<RunCheckResult> => {
    const sb = context.supabase;
    const uid = context.userId;

    const { data: credits } = await sb
      .from("credits")
      .select("similarity_credits,ai_credits,similarity_used,ai_used,max_words")
      .eq("user_id", uid)
      .maybeSingle();
    if (!credits) throw new Error("Your account has no credit record yet. Contact support.");

    const words = data.text.trim().split(/\s+/).filter(Boolean).length;
    if (words > credits.max_words)
      throw new Error(
        `This document is ${words} words. Your plan allows ${credits.max_words} words per check — upgrade your plan for larger documents.`,
      );

    const isAi = data.kind === "ai";
    const balance = isAi ? credits.ai_credits : credits.similarity_credits;
    if (balance < 1)
      throw new Error(
        isAi
          ? "You have no AI credits left. Top up or upgrade your plan."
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
      similarity_credits: isAi ? credits.similarity_credits : credits.similarity_credits - 1,
      ai_credits: isAi ? credits.ai_credits - 1 : credits.ai_credits,
      similarity_used: isAi ? credits.similarity_used : credits.similarity_used + 1,
      ai_used: isAi ? credits.ai_used + 1 : credits.ai_used,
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
