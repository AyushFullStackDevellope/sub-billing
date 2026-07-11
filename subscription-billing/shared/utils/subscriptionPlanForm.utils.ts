/**
 * Subscription Plan Form Utilities
 *
 * Small helpers for plan code generation, price display conversion,
 * and status mapping used by the create/edit form.
 */
import type {
  SubscriptionPlan,
  SubscriptionPlanFormValues,
} from "../../subscription-plans/types/subscriptionPlans.types";
import {
  subscriptionBillingDefaultFormStatus,
  subscriptionBillingFormStatusValues,
} from "../constants/subscriptionBilling.constants";

export const toPlanCode = (value: string) =>
  value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

export const centsToInput = (value?: number) => (value ? String(value / 100) : "");

export const statusToForm = (
  status: SubscriptionPlan["status"],
): SubscriptionPlanFormValues["status"] =>
  status === "inactive" || status === "archived" || status === "expired"
    ? subscriptionBillingFormStatusValues.inactive
    : subscriptionBillingDefaultFormStatus;

export const normalizeNumber = (value: string) => value.replace(/\D/g, "");

export const isValidJsonObjectString = (value: string) => {
  const normalized = value.trim();
  if (!normalized) return true;
  try {
    const parsed = JSON.parse(normalized) as unknown;
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed);
  } catch {
    return false;
  }
};

export const formatJsonObjectString = (value: string) => {
  const normalized = value.trim();
  if (!normalized) return "{}";
  try {
    const parsed = JSON.parse(normalized) as unknown;
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
      ? JSON.stringify(parsed, null, 2)
      : value;
  } catch {
    return value;
  }
};
