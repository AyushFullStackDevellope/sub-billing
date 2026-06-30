export type SubscriptionBillingTabId =
  | "tenants-institutes"
  | "subscription-plans"
  | "coupon-codes"
  | "agreement-keys";

export type SubscriptionStatus = "active" | "trial" | "past_due" | "cancelled";

export type SubscriptionPlanStatus =
  | "active"
  | "subscribed"
  | "trial"
  | "draft"
  | "inactive"
  | "archived"
  | "expired"
  | "not_subscribed";

export type CouponCodeStatus =
  | "active"
  | "scheduled"
  | "trial"
  | "inactive"
  | "expired"
  | "disabled"
  | "not_subscribed";

export type AgreementKeyStatus =
  | "active"
  | "subscribed"
  | "trial"
  | "pending"
  | "inactive"
  | "expired"
  | "revoked"
  | "not_subscribed";

export interface SubscriptionBillingTab {
  id: SubscriptionBillingTabId;
  label: string;
  supportsCreateAction: boolean;
}

export interface TenantInstituteSubscription {
  id: string;
  assignedUser: {
    email: string;
    name: string;
    phone: string;
  };
  city?: string;
  instituteId: string;
  instituteSubtype: string;
  instituteType: string;
  tenantName: string;
  tenantId: string;
  tenantType: string;
  instituteName: string;
  planName: string;
  registrationDate?: string | null;
  signupProgress: string;
  state?: string;
  status: SubscriptionStatus;
  renewalDate: string | null;
  billingEmail: string;
  updatedAt?: string | null;
}

export interface InstituteDetailActivity {
  id: string;
  time: string;
  title: string;
  tone: "blue" | "green" | "slate" | "violet";
}

export interface InstituteDetailDocument {
  date: string;
  id: string;
  name: string;
  size: string;
  uploadedBy: string;
}

export interface InstituteDetailSignupStep {
  id: string;
  label: string;
  status: "Completed" | "In Progress" | "Pending";
}

export interface InstituteDetailSubscription {
  amount: string;
  cycle: string;
  id: string;
  label: "Current Plan" | "Last Plan";
  planName: string;
}

export interface InstituteDetailTos {
  acceptedDate: string;
  id: string;
  title: string;
  version: string;
}

export interface InstituteDetailAssignedUser {
  email: string;
  id: string;
  name: string;
  phone: string;
  role: string;
}

export interface InstituteDetailData {
  activity: InstituteDetailActivity[];
  assignedUsers: InstituteDetailAssignedUser[];
  documents: InstituteDetailDocument[];
  institute: TenantInstituteSubscription;
  signupSteps: InstituteDetailSignupStep[];
  subscriptions: InstituteDetailSubscription[];
  tos: InstituteDetailTos[];
  verificationLabel: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  planCode?: string;
  description?: string;
  billingCycle: "monthly" | "quarterly" | "yearly";
  priceCents: number;
  monthlyPriceCents: number;
  quarterlyPriceCents?: number;
  halfYearlyPriceCents?: number;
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

export interface SubscriptionPlanOption {
  id: string;
  isDefault: boolean;
  value: string;
  extraPrice: string;
  displayLabel: string;
  metadata: string;
}

export interface CouponCode {
  id: string;
  code: string;
  country: string;
  discountLabel: string;
  status: CouponCodeStatus;
  validFrom: string | null;
  validUntil: string | null;
  type: string;
  subtype: string;
  planName: string;
  maxLimit: number | null;
}

export interface AgreementKey {
  id: string;
  aiCredits: number;
  keyName: string;
  tenantName: string;
  status: AgreementKeyStatus;
  issuedAt: string | null;
  expiresAt: string | null;
  userLimit: number;
  branchCount: number;
  storageLimitLabel: string;
}

export type SubscriptionBillingModalMode = "create" | "edit" | "view";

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
  billingCycle: "monthly" | "quarterly" | "half_yearly" | "yearly" | "custom_contract";
  country: string;
  currency: string;
  description: string;
  features: Array<{ id: string; label: string }>;
  halfYearlyPrice: string;
  instituteCount: string;
  monthlyPrice: string;
  planCode: string;
  planName: string;
  pricingOptions: SubscriptionPlanPricingOption[];
  quarterlyPrice: string;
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
  halfYearlyPrice: string;
  monthlyPrice: string;
  quarterlyPrice: string;
  yearlyPrice: string;
}

export interface CouponCodeFormValues {
  code: string;
  country: string;
  discountLabel: string;
  maxLimit: string;
  planName: string;
  status: "Active" | "Inactive";
  subtype: string;
  type: string;
  validFrom: string;
  validUntil: string;
}

export interface AgreementKeyFormValues {
  aiCredits: string;
  branchCount: string;
  expiresAt: string;
  issuedAt: string;
  keyName: string;
  status: "Active" | "Inactive";
  storageLimitLabel: string;
  userLimit: string;
}
