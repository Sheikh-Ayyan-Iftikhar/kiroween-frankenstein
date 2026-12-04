import type { PlanId } from "@/types";

// Single source of truth for pricing and feature gating. No real payments.
export const PLANS: Record<PlanId, { name: string; priceUsd: number; features: string[] }> = {
  free: { name: "Free", priceUsd: 0, features: ["Create meetings", "Basic meeting room", "Basic transcript", "Limited summary demo", "Meeting history"] },
  premium: { name: "Premium", priceUsd: 12, features: ["Advanced summaries", "Extended transcript", "Advanced action items", "Spoken summaries (The Creature Speaks)", "Voice selection", "Meeting memory", "Report export UI"] },
};

export const PREMIUM_FEATURES = ["voice-summary", "advanced-summary", "memory", "export"] as const;
export const canUse = (plan: PlanId, feature: (typeof PREMIUM_FEATURES)[number]) => plan === "premium" || !PREMIUM_FEATURES.includes(feature);
