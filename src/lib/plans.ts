/**
 * Great Media Checker pricing catalogue.
 *
 * Credit types are strictly separate:
 *  - ai          -> AI writing-pattern reviews only
 *  - plagiarism  -> plagiarism / similarity checks only
 *  - combined    -> one submission that produces BOTH reports, costing ONE combined credit
 */

export type CreditType = "ai" | "plagiarism" | "combined";

export type PlanCategory =
  | "free"
  | "individual_ai"
  | "individual_plagiarism"
  | "individual_combined"
  | "payg"
  | "student"
  | "private";

export type Billing = "monthly" | "one_time";

export interface Plan {
  id: string;
  name: string;
  category: PlanCategory;
  billing: Billing;
  priceNgn: number;
  /** Credits granted per billing cycle (or per purchase for pay-as-you-go). */
  ai: number;
  plagiarism: number;
  combined: number;
  /** 0 means "no Great Media Checker-imposed word limit". */
  maxWords: number;
  /** Seats for shared plans (owner included). */
  seats: number;
  shared: boolean;
  audience: string;
  features: string[];
  popular?: boolean;
}

export const WORD_LIMIT_NOTE = "*Document size remains subject to current file-processing limits.";
export const NO_WORD_LIMIT_LABEL = "No Great Media Checker-imposed word limit*";

export const FREE_PLAN: Plan = {
  id: "free",
  name: "Free",
  category: "free",
  billing: "monthly",
  priceNgn: 0,
  ai: 2,
  plagiarism: 2,
  combined: 0,
  maxWords: 5000,
  seats: 1,
  shared: false,
  audience: "Try the platform",
  features: [
    "2 AI writing-pattern reviews per month",
    "2 local repeated-text reviews per month",
    "Up to 5,000 words per document",
    "Basic reports and limited history",
    "Combined AI + similarity reviews not included",
  ],
};

const paid = (
  id: string,
  name: string,
  category: PlanCategory,
  priceNgn: number,
  credits: number,
  type: CreditType,
  audience: string,
  extra: Partial<Plan> = {},
): Plan => ({
  id,
  name,
  category,
  billing: "monthly",
  priceNgn,
  ai: type === "ai" ? credits : 0,
  plagiarism: type === "plagiarism" ? credits : 0,
  combined: type === "combined" ? credits : 0,
  maxWords: 0,
  seats: 1,
  shared: false,
  audience,
  features: [
    `${credits} ${type === "combined" ? "combined AI + similarity" : type === "ai" ? "AI writing-pattern" : "local similarity"} reviews per month`,
    NO_WORD_LIMIT_LABEL,
    "Sentence-level document highlighting",
    "Downloadable PDF reports",
    "Full document history",
  ],
  ...extra,
});

export const AI_PLANS: Plan[] = [
  paid("ai_starter", "Starter", "individual_ai", 15000, 4, "ai", "Occasional AI checks"),
  paid("ai_basic", "Basic", "individual_ai", 25000, 7, "ai", "Regular AI checks"),
  paid("ai_standard", "Standard", "individual_ai", 45000, 15, "ai", "Frequent AI checks"),
  paid("ai_pro", "Pro", "individual_ai", 120000, 30, "ai", "Heavy AI checking"),
];

export const PLAGIARISM_PLANS: Plan[] = [
  paid("plag_starter", "Starter", "individual_plagiarism", 15000, 4, "plagiarism", "Occasional local similarity reviews"),
  paid("plag_basic", "Basic", "individual_plagiarism", 25000, 7, "plagiarism", "Regular local similarity reviews"),
  paid("plag_standard", "Standard", "individual_plagiarism", 50000, 15, "plagiarism", "Frequent local similarity reviews"),
  paid("plag_pro", "Pro", "individual_plagiarism", 120000, 30, "plagiarism", "High-volume local similarity reviews"),
];

export const COMBINED_PLANS: Plan[] = [
  paid("combo_starter", "Starter", "individual_combined", 20000, 4, "combined", "Both review reports, occasionally"),
  paid("combo_basic", "Basic", "individual_combined", 35000, 7, "combined", "Both review reports, regularly", {
    popular: true,
  }),
  paid("combo_standard", "Standard", "individual_combined", 65000, 15, "combined", "Both review reports, frequently"),
  paid("combo_pro", "Pro", "individual_combined", 160000, 30, "combined", "Both review reports, heavy use"),
];

const payg = (id: string, name: string, priceNgn: number, type: CreditType, blurb: string): Plan => ({
  id,
  name,
  category: "payg",
  billing: "one_time",
  priceNgn,
  ai: type === "ai" ? 1 : 0,
  plagiarism: type === "plagiarism" ? 1 : 0,
  combined: type === "combined" ? 1 : 0,
  maxWords: 0,
  seats: 1,
  shared: false,
  audience: blurb,
  features: ["One-time purchase — no subscription", NO_WORD_LIMIT_LABEL, "Credit never creates a recurring charge"],
});

export const PAYG_PLANS: Plan[] = [
  payg("payg_ai", "AI writing-pattern review", 5000, "ai", "One AI writing-pattern review"),
  payg("payg_plag", "Local similarity review", 5000, "plagiarism", "One local similarity review"),
  payg("payg_combined", "AI + similarity review", 8000, "combined", "Both review reports from one submission"),
];

const shared = (
  id: string,
  name: string,
  category: PlanCategory,
  priceNgn: number,
  credits: number,
  type: CreditType,
  audience: string,
): Plan => ({
  id,
  name,
  category,
  billing: "monthly",
  priceNgn,
  ai: type === "ai" ? credits : 0,
  plagiarism: type === "plagiarism" ? credits : 0,
  combined: type === "combined" ? credits : 0,
  maxWords: 0,
  seats: 5,
  shared: true,
  audience,
  features: [
    "Up to 5 people",
    `Shared pool of ${credits} ${type === "combined" ? "combined AI + similarity" : type === "ai" ? "AI writing-pattern" : "local similarity"} reviews per month`,
    "Owner invites and manages members",
    "Owner sees usage and remaining shared credits",
    NO_WORD_LIMIT_LABEL,
  ],
});

export const STUDENT_PLANS: Plan[] = [
  shared("student_plag", "Student Similarity", "student", 25000, 7, "plagiarism", "Small student groups"),
  shared("student_ai", "Student AI", "student", 25000, 7, "ai", "Small student groups"),
  shared("student_combo", "Student AI + Similarity", "student", 40000, 10, "combined", "Small student groups"),
];

export const PRIVATE_PLANS: Plan[] = [
  shared("private_plag", "Private Similarity", "private", 40000, 12, "plagiarism", "Private group of up to 5"),
  shared("private_ai", "Private AI", "private", 40000, 12, "ai", "Private group of up to 5"),
  shared("private_combo", "Private AI + Similarity", "private", 80000, 20, "combined", "Private group of up to 5"),
];

export const ALL_PLANS: Plan[] = [
  FREE_PLAN,
  ...AI_PLANS,
  ...PLAGIARISM_PLANS,
  ...COMBINED_PLANS,
  ...PAYG_PLANS,
  ...STUDENT_PLANS,
  ...PRIVATE_PLANS,
];

/** Complete catalogue used by pricing and plan selectors. */
export const PLANS = ALL_PLANS;

export const getPlan = (id: string): Plan | undefined => ALL_PLANS.find((p) => p.id === id);

export const naira = (n: number) => (n === 0 ? "Free" : `₦${n.toLocaleString("en-NG")}`);

export const wordLimitLabel = (maxWords: number) =>
  maxWords > 0 ? `Up to ${maxWords.toLocaleString()} words per document` : NO_WORD_LIMIT_LABEL;
