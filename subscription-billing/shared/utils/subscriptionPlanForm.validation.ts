import type {
  SubscriptionPlan,
  SubscriptionPlanFormValues,
} from "../../subscription-plans/types/subscriptionPlans.types";
import type { SubscriptionPlanStepId } from "../../subscription-plans/types/subscriptionPlans.types";

export const hasDuplicatePlanCode = (
  values: SubscriptionPlanFormValues,
  existingPlanCodes: string[],
  initialValue?: SubscriptionPlan | null,
) =>
  existingPlanCodes
    .map((code) => code.toLowerCase())
    .filter((code) => code !== (initialValue?.planCode ?? "").toLowerCase())
    .includes(values.planCode.trim().toLowerCase());

export const isSubscriptionPlanInfoValid = (
  values: SubscriptionPlanFormValues,
  existingPlanCodes: string[],
  initialValue?: SubscriptionPlan | null,
) =>
  Boolean(values.planName.trim()) &&
  Boolean(values.planCode.trim()) &&
  Boolean(values.type.trim()) &&
  Boolean(values.subtype.trim()) &&
  Boolean(values.instituteCount.trim()) &&
  Boolean(values.status.trim()) &&
  !hasDuplicatePlanCode(values, existingPlanCodes, initialValue);

export const isSubscriptionPricingValid = (values: SubscriptionPlanFormValues) =>
  Boolean(values.country.trim()) &&
  Boolean(values.currency.trim()) &&
  Boolean(values.monthlyPrice.trim()) &&
  Boolean(values.yearlyPrice.trim());

const hasValidOptionRows = (rows: SubscriptionPlanFormValues["storageOptions"]) =>
  rows.length > 0 && rows.some((row) => row.isDefault) && !hasIncompleteOptionRows(rows);

const hasIncompleteOptionRows = (rows: SubscriptionPlanFormValues["storageOptions"]) =>
  rows.some(
    (row) =>
      !row.value.trim() ||
      !row.displayLabel.trim() ||
      !row.extraPrice.trim() ||
      !row.metadata.trim(),
  );

export const isSubscriptionPlanStepValid = (
  step: SubscriptionPlanStepId,
  values: SubscriptionPlanFormValues,
  existingPlanCodes: string[],
  initialValue?: SubscriptionPlan | null,
) => {
  if (step === "plan-info") {
    return isSubscriptionPlanInfoValid(values, existingPlanCodes, initialValue);
  }

  if (step === "pricing") {
    return isSubscriptionPricingValid(values);
  }

  if (step === "storage") {
    return hasValidOptionRows(values.storageOptions);
  }

  if (step === "user-limits") {
    return hasValidOptionRows(values.userLimitOptions);
  }

  if (step === "ai-credits") {
    return hasValidOptionRows(values.aiCreditOptions);
  }

  return true;
};

export const getSubscriptionPlanStepRequirements = (
  step: SubscriptionPlanStepId,
  values: SubscriptionPlanFormValues,
  existingPlanCodes: string[],
  initialValue?: SubscriptionPlan | null,
) => {
  const requirementKey = (name: string) =>
    `app.subscriptionBilling.createPlan.requirements.${name}`;

  if (step === "plan-info") {
    return [
      !values.planName.trim() ? requirementKey("planName") : null,
      !values.type.trim() ? requirementKey("instituteType") : null,
      !values.subtype.trim() ? requirementKey("subType") : null,
      !values.instituteCount.trim() ? requirementKey("instituteCount") : null,
      !values.status.trim() ? requirementKey("status") : null,
      !values.planCode.trim() ? requirementKey("planCodeGenerated") : null,
      hasDuplicatePlanCode(values, existingPlanCodes, initialValue)
        ? requirementKey("planCodeUnique")
        : null,
    ].filter((item): item is string => Boolean(item));
  }

  if (step === "pricing") {
    return [
      !values.country.trim() ? requirementKey("country") : null,
      !values.currency.trim() ? requirementKey("currency") : null,
      !values.monthlyPrice.trim() ? requirementKey("monthlyPrice") : null,
      !values.yearlyPrice.trim() ? requirementKey("yearlyPrice") : null,
    ].filter((item): item is string => Boolean(item));
  }

  if (step === "storage") {
    return [
      values.storageOptions.length === 0 ? requirementKey("storageAdd") : null,
      values.storageOptions.length > 0 && !values.storageOptions.some((row) => row.isDefault)
        ? requirementKey("storageDefault")
        : null,
      hasIncompleteOptionRows(values.storageOptions) ? requirementKey("storageComplete") : null,
    ].filter((item): item is string => Boolean(item));
  }

  if (step === "user-limits") {
    return [
      values.userLimitOptions.length === 0 ? requirementKey("userAdd") : null,
      values.userLimitOptions.length > 0 && !values.userLimitOptions.some((row) => row.isDefault)
        ? requirementKey("userDefault")
        : null,
      hasIncompleteOptionRows(values.userLimitOptions) ? requirementKey("userComplete") : null,
    ].filter((item): item is string => Boolean(item));
  }

  if (step === "ai-credits") {
    return [
      values.aiCreditOptions.length === 0 ? requirementKey("aiAdd") : null,
      values.aiCreditOptions.length > 0 && !values.aiCreditOptions.some((row) => row.isDefault)
        ? requirementKey("aiDefault")
        : null,
      hasIncompleteOptionRows(values.aiCreditOptions) ? requirementKey("aiComplete") : null,
    ].filter((item): item is string => Boolean(item));
  }

  return [];
};
