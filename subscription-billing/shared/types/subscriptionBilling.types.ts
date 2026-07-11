/**
 * Subscription Billing Types
 *
 * Central TypeScript contracts for list rows, detail data, modal values,
 * and Subscription Plan create/edit form values.
 */
export type SubscriptionBillingTabId =
  | "tenants-institutes"
  | "subscription-plans"
  | "coupon-codes"
  | "agreement-keys";

export type SubscriptionBillingCreateOptionId =
  | "subscription-plan"
  | "coupon-code"
  | "agreement-key";

export type SubscriptionStatus =
  | "active"
  | "canceled"
  | "cancelled"
  | "expired"
  | "inactive"
  | "past_due"
  | "revoked"
  | "trial";

export interface SubscriptionBillingTab {
  id: SubscriptionBillingTabId;
  supportsCreateAction: boolean;
}

export type SubscriptionBillingModalMode = "create" | "edit" | "view";
