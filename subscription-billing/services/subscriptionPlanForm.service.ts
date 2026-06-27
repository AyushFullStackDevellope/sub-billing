import type {
  SubscriptionPlan,
  SubscriptionPlanFormValues,
  SubscriptionPlanOption,
  SubscriptionPlanPricingOption,
} from "../types/subscriptionBilling.types";
import {
  centsToInput,
  defaultAiCreditOptions,
  defaultPlanFeatures,
  defaultStorageOptions,
  defaultUserLimitOptions,
  statusToForm,
  subscriptionBillingFormDefaults,
  subscriptionPlanCountryCurrencyOptions,
  subscriptionPlanOptionMetadata,
  toPlanCode,
} from "../utils";

export const createSubscriptionPlanOption = (
  value: string,
  extraPrice: string,
  displayLabel: string,
  isDefault = false,
): SubscriptionPlanOption => ({
  id: `${value}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  displayLabel,
  extraPrice,
  isDefault,
  metadata: subscriptionPlanOptionMetadata,
  value,
});

export const createSubscriptionPlanPricingOption = (): SubscriptionPlanPricingOption => ({
  id: `pricing-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  country: subscriptionPlanCountryCurrencyOptions[0].country,
  currency: subscriptionPlanCountryCurrencyOptions[0].currency,
  halfYearlyPrice: "",
  monthlyPrice: "",
  quarterlyPrice: "",
  yearlyPrice: "",
});

export const getInitialSubscriptionPlanValues = (
  plan?: SubscriptionPlan | null,
): SubscriptionPlanFormValues => ({
  aiCreditOptions: plan?.aiCreditOptions ?? defaultAiCreditOptions,
  billingCycle: "monthly",
  country: plan?.country ?? subscriptionPlanCountryCurrencyOptions[0].country,
  currency: plan?.currency === "INR" ? "₹" : plan?.currency ?? "₹",
  description: plan?.description ?? "",
  features:
    plan?.features?.map((feature, index) => ({
      id: `feature-${index}-${feature}`,
      label: feature,
    })) ?? defaultPlanFeatures,
  halfYearlyPrice: centsToInput(plan?.halfYearlyPriceCents) || "2990",
  instituteCount: plan?.instituteLimit ? String(plan.instituteLimit) : "",
  monthlyPrice: centsToInput(plan?.monthlyPriceCents) || "990",
  planCode: plan?.planCode ?? toPlanCode(plan?.name ?? ""),
  planName: plan?.name ?? "",
  pricingOptions: [],
  quarterlyPrice: centsToInput(plan?.quarterlyPriceCents) || "1190",
  status: plan ? statusToForm(plan.status) : subscriptionBillingFormDefaults.activeStatus,
  storageOptions: plan?.storageOptions ?? defaultStorageOptions,
  subtype: plan?.subtype ?? "",
  trialDays: plan?.trialDays ? String(plan.trialDays) : "15",
  trialEnabled: (plan?.trialDays ?? 15) > 0,
  type: plan?.type ?? "",
  userLimitOptions: plan?.userLimitOptions ?? defaultUserLimitOptions,
  yearlyPrice: centsToInput(plan?.yearlyPriceCents) || "4990",
});
