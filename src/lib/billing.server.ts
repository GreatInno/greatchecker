import { getPlan, FREE_PLAN, type CreditType } from "./plans";

/** Server-only credit cycle + shared-pool helpers. Never imported by client code. */

export interface CreditRow {
  user_id: string;
  similarity_credits: number;
  ai_credits: number;
  combined_credits: number;
  similarity_used: number;
  ai_used: number;
  combined_used: number;
  max_words: number;
  period_start: string;
}

export interface GroupRow {
  id: string;
  name: string;
  plan_id: string;
  category: string;
  seats: number;
  status: string;
  ai_credits: number;
  plagiarism_credits: number;
  combined_credits: number;
  ai_used: number;
  plagiarism_used: number;
  combined_used: number;
  period_start: string;
  owner_user_id: string;
}

const MS_DAY = 86_400_000;

/** True when a full monthly cycle has elapsed since `periodStart`. */
export function cycleElapsed(periodStart: string | null): boolean {
  if (!periodStart) return true;
  const start = new Date(`${periodStart}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) return true;
  const next = new Date(start);
  next.setUTCMonth(next.getUTCMonth() + 1);
  return Date.now() >= next.getTime() - MS_DAY * 0;
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Grants the current plan's credits once per billing cycle.
 * Idempotent: the update only applies while `period_start` still holds the old
 * value, so refreshes, repeated webhooks and parallel requests cannot double-grant.
 */
export async function ensureCreditCycle(
  admin: any,
  userId: string,
  credits: CreditRow,
  planId: string,
): Promise<CreditRow> {
  if (!cycleElapsed(credits.period_start)) return credits;
  const plan = getPlan(planId) ?? FREE_PLAN;
  if (plan.billing !== "monthly" || plan.shared) {
    // Pay-as-you-go balances never expire; just roll the period forward.
    const { data } = await admin
      .from("credits")
      .update({ period_start: today(), updated_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("period_start", credits.period_start)
      .select("*")
      .maybeSingle();
    return (data as CreditRow) ?? credits;
  }

  // Leftover pay-as-you-go credits (anything above the plan grant) carry over.
  const carry = (balance: number, grant: number) => grant + Math.max(0, balance - grant);

  const { data } = await admin
    .from("credits")
    .update({
      ai_credits: carry(credits.ai_credits, plan.ai),
      similarity_credits: carry(credits.similarity_credits, plan.plagiarism),
      combined_credits: carry(credits.combined_credits, plan.combined),
      ai_used: 0,
      similarity_used: 0,
      combined_used: 0,
      max_words: plan.maxWords === 0 ? 1_000_000 : plan.maxWords,
      period_start: today(),
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("period_start", credits.period_start)
    .select("*")
    .maybeSingle();

  return (data as CreditRow) ?? credits;
}

/** The active shared group (owned or joined) whose pool the user draws from. */
export async function findSharedGroup(admin: any, userId: string): Promise<GroupRow | null> {
  const { data: owned } = await admin
    .from("sharing_groups")
    .select("*")
    .eq("owner_user_id", userId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1);
  if (owned?.length) return await ensureGroupCycle(admin, owned[0] as GroupRow);

  const { data: member } = await admin
    .from("sharing_group_members")
    .select("group_id")
    .eq("user_id", userId)
    .eq("status", "active")
    .limit(1);
  const groupId = member?.[0]?.group_id;
  if (!groupId) return null;
  const { data: group } = await admin
    .from("sharing_groups")
    .select("*")
    .eq("id", groupId)
    .eq("status", "active")
    .maybeSingle();
  return group ? await ensureGroupCycle(admin, group as GroupRow) : null;
}

export async function ensureGroupCycle(admin: any, group: GroupRow): Promise<GroupRow> {
  if (!cycleElapsed(group.period_start)) return group;
  const plan = getPlan(group.plan_id);
  if (!plan) return group;
  const { data } = await admin
    .from("sharing_groups")
    .update({
      ai_credits: plan.ai,
      plagiarism_credits: plan.plagiarism,
      combined_credits: plan.combined,
      ai_used: 0,
      plagiarism_used: 0,
      combined_used: 0,
      period_start: today(),
    })
    .eq("id", group.id)
    .eq("period_start", group.period_start)
    .select("*")
    .maybeSingle();
  return (data as GroupRow) ?? group;
}

const GROUP_BALANCE: Record<CreditType, keyof GroupRow> = {
  ai: "ai_credits",
  plagiarism: "plagiarism_credits",
  combined: "combined_credits",
};
const GROUP_USED: Record<CreditType, keyof GroupRow> = {
  ai: "ai_used",
  plagiarism: "plagiarism_used",
  combined: "combined_used",
};
const OWN_BALANCE: Record<CreditType, keyof CreditRow> = {
  ai: "ai_credits",
  plagiarism: "similarity_credits",
  combined: "combined_credits",
};
const OWN_USED: Record<CreditType, keyof CreditRow> = {
  ai: "ai_used",
  plagiarism: "similarity_used",
  combined: "combined_used",
};

export const NO_CREDIT_MESSAGE: Record<CreditType, string> = {
  ai: "You have no AI detection credits left. Choose an AI plan, a combined plan, or buy a single AI check.",
  plagiarism:
    "You have no plagiarism credits left. Choose a plagiarism plan, a combined plan, or buy a single plagiarism check.",
  combined:
    "You have no combined AI + plagiarism credits left. Choose a combined plan or buy a single combined check.",
};

export interface ConsumeResult {
  source: "group" | "personal";
  credits: CreditRow;
  group: GroupRow | null;
}

/**
 * Spends exactly ONE credit of the given type. A combined check spends one
 * combined credit and never touches AI or plagiarism balances.
 */
export async function consumeCredit(
  admin: any,
  userId: string,
  credits: CreditRow,
  group: GroupRow | null,
  type: CreditType,
): Promise<ConsumeResult> {
  if (group && (group[GROUP_BALANCE[type]] as number) > 0) {
    const balance = group[GROUP_BALANCE[type]] as number;
    const used = group[GROUP_USED[type]] as number;
    const { data } = await admin
      .from("sharing_groups")
      .update({ [GROUP_BALANCE[type]]: balance - 1, [GROUP_USED[type]]: used + 1 })
      .eq("id", group.id)
      .eq(GROUP_BALANCE[type], balance)
      .select("*")
      .maybeSingle();
    if (data) return { source: "group", credits, group: data as GroupRow };
  }

  const balance = credits[OWN_BALANCE[type]] as number;
  if (balance < 1) throw new Error(NO_CREDIT_MESSAGE[type]);
  const used = credits[OWN_USED[type]] as number;
  const { data } = await admin
    .from("credits")
    .update({
      [OWN_BALANCE[type]]: balance - 1,
      [OWN_USED[type]]: used + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq(OWN_BALANCE[type], balance)
    .select("*")
    .maybeSingle();
  if (!data) throw new Error("Your credits changed while this check was starting. Please try again.");
  return { source: "personal", credits: data as CreditRow, group };
}
