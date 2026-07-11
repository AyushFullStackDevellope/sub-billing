import {
  centsToInput,
  defaultPlanFeatures,
  statusToForm,
  subscriptionBillingDefaultFormStatus,
  subscriptionPlanCountryCurrencyOptions,
  subscriptionPlanOptionMetadata,
  toPlanCode,
} from "../../shared/utils/index";
import type {
  SubscriptionPlan,
  SubscriptionPlanFormValues,
  SubscriptionPlanOption,
  SubscriptionPlanPricingOption,
} from "../types/subscriptionPlans.types";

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
  monthlyPrice: "",
  yearlyPrice: "",
});

export const getInitialSubscriptionPlanValues = (
  plan?: SubscriptionPlan | null,
): SubscriptionPlanFormValues => ({
  aiCreditOptions: plan?.aiCreditOptions ?? [],
  billingCycle: "monthly",
  country: plan?.country ?? subscriptionPlanCountryCurrencyOptions[0].country,
  currency: plan?.currency === "INR" ? "₹" : (plan?.currency ?? "₹"),
  description: plan?.description ?? "",
  features:
    plan?.features?.map((feature, index) => ({
      id: `feature-${index}-${feature}`,
      label: feature,
    })) ?? defaultPlanFeatures,
  instituteCount: plan?.instituteLimit ? String(plan.instituteLimit) : "",
  monthlyPrice: centsToInput(plan?.monthlyPriceCents) || "",
  planCode: plan?.planCode ?? toPlanCode(plan?.name ?? ""),
  planName: plan?.name ?? "",
  pricingOptions: [],
  status: plan ? statusToForm(plan.status) : subscriptionBillingDefaultFormStatus,
  storageOptions: plan?.storageOptions ?? [],
  subtype: plan?.subtype ?? "",
  trialDays: plan?.trialDays ? String(plan.trialDays) : "",
  trialEnabled: (plan?.trialDays ?? 0) > 0,
  type: plan?.type ?? "",
  userLimitOptions: plan?.userLimitOptions ?? [],
  yearlyPrice: centsToInput(plan?.yearlyPriceCents) || "",
});
