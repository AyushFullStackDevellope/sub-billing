import type {
  SubscriptionPlan,
  SubscriptionPlanFormValues,
} from "../types/subscriptionBilling.types";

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
  status === "inactive" || status === "archived" || status === "expired" ? "Inactive" : "Active";
