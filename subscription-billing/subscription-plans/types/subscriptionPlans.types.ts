export interface SubscriptionPlan {
  id: string;
  name: string;
  planCode?: string;
  description?: string;
  billingCycle: "monthly" | "yearly";
  priceCents: number;
  monthlyPriceCents: number;
  yearlyPriceCents: number;
  currency: string;
  country?: string;
  status: SubscriptionPlanStatus;
  instituteLimit: number | null;
  type: string;
  subtype: string;
  defaultStorageLabel: string;
  defaultPeopleLimit: number;
  aiCreditLimit?: number;
  displayOrder?: number;
  trialDays?: number;
  features?: string[];
  storageOptions?: SubscriptionPlanOption[];
  userLimitOptions?: SubscriptionPlanOption[];
  aiCreditOptions?: SubscriptionPlanOption[];
}
export type SubscriptionPlanStatus =
  | "active"
  | "subscribed"
  | "trial"
  | "draft"
  | "inactive"
  | "archived"
  | "expired"
  | "not_subscribed";
export interface SubscriptionPlanOption {
  id: string;
  isDefault: boolean;
  value: string;
  extraPrice: string;
  displayLabel: string;
  metadata: string;
}
export type SubscriptionPlanStepId =
  | "plan-info"
  | "pricing"
  | "storage"
  | "user-limits"
  | "ai-credits"
  | "trial-days"
  | "features";
export interface SubscriptionPlanFormValues {
  aiCreditOptions: SubscriptionPlanOption[];
  billingCycle: "monthly" | "yearly" | "custom_contract";
  country: string;
  currency: string;
  description: string;
  features: Array<{ id: string; label: string }>;
  instituteCount: string;
  monthlyPrice: string;
  planCode: string;
  planName: string;
  pricingOptions: SubscriptionPlanPricingOption[];
  status: "Active" | "Inactive";
  storageOptions: SubscriptionPlanOption[];
  subtype: string;
  trialDays: string;
  trialEnabled: boolean;
  type: string;
  userLimitOptions: SubscriptionPlanOption[];
  yearlyPrice: string;
}
export interface SubscriptionPlanPricingOption {
  id: string;
  country: string;
  currency: string;
  monthlyPrice: string;
  yearlyPrice: string;
}
