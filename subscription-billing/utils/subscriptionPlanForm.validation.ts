import type {
  SubscriptionPlan,
  SubscriptionPlanFormValues,
} from "../types/subscriptionBilling.types";
import type { SubscriptionPlanStepId } from "../types/subscriptionBilling.types";

// TODO(EPIC-6 backend): Replace local unique validation for planCode with a backend database check/query endpoint.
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
  Boolean(values.yearlyPrice.trim()) &&
  Boolean(values.quarterlyPrice.trim()) &&
  Boolean(values.halfYearlyPrice.trim());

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

  return true;
};

export const getSubscriptionPlanStepRequirements = (
  step: SubscriptionPlanStepId,
  values: SubscriptionPlanFormValues,
  existingPlanCodes: string[],
  initialValue?: SubscriptionPlan | null,
) => {
  if (step === "plan-info") {
    return [
      !values.planName.trim() ? "Plan Name is required." : null,
      !values.type.trim() ? "Institute Type is required." : null,
      !values.subtype.trim() ? "Sub Type is required." : null,
      !values.instituteCount.trim() ? "Institute Count is required." : null,
      !values.status.trim() ? "Status is required." : null,
      !values.planCode.trim() ? "Plan Code is generated from Plan Name." : null,
      hasDuplicatePlanCode(values, existingPlanCodes, initialValue)
        ? "Plan Code must be unique."
        : null,
    ].filter((item): item is string => Boolean(item));
  }

  if (step === "pricing") {
    return [
      !values.country.trim() ? "Country is required." : null,
      !values.currency.trim() ? "Currency is required." : null,
      !values.monthlyPrice.trim() ? "Monthly price is required." : null,
      !values.quarterlyPrice.trim() ? "Quarterly price is required." : null,
      !values.halfYearlyPrice.trim() ? "Half yearly price is required." : null,
      !values.yearlyPrice.trim() ? "Yearly price is required." : null,
    ].filter((item): item is string => Boolean(item));
  }

  return [];
};
