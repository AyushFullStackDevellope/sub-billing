import { KeyRound, Percent, ReceiptText } from "lucide-react";
import React from "react";

import type {
  SubscriptionPlanFormValues,
  SubscriptionPlanStepId,
} from "../../subscription-plans/types/subscriptionPlans.types";
import type {
  AssignedUser,
  InstituteDetailActivity,
  InstituteDetailDocument,
  InstituteDetailSignupStep,
  InstituteDetailTos,
  TenantInstituteSubscription,
} from "../../tenant-institutes/types/tenantInstitutes.types";
import type {
  SubscriptionBillingCreateOptionId,
  SubscriptionBillingTab,
  SubscriptionBillingTabId,
} from "../types/subscriptionBilling.types";

type Translate = (key: string) => string;
type SubscriptionBillingFormStatus = SubscriptionPlanFormValues["status"];

// No assigned users until they are actually assigned via the Assign Users dialog/API.
const emptyAssignedUser: AssignedUser = {
  avatarUrl: null,
  email: "",
  id: "",
  name: "",
  phone: "",
};

// Shared EPIC-6 frontend constants: tabs, permission keys, and approved temporary fallback data.
// All keys live under the single `subscription_billing` module (action-style, not dotted
// child-modules) so the Role Permission UI renders one Subscription & Billing card.
export const subscriptionBillingPermissions = {
  auditView: "subscription_billing.audit_view",
  create: "subscription_billing.create",
  deactivate: "subscription_billing.deactivate",
  delete: "subscription_billing.delete",
  edit: "subscription_billing.edit",
  revoke: "subscription_billing.revoke",
  supportUpdate: "subscription_billing.support_update",
  validate: "subscription_billing.validate",
  viewAgreementKeys: "subscription_billing.view_agreement_keys",
  viewCouponCodes: "subscription_billing.view_coupon_codes",
  viewSubscriptionPlans: "subscription_billing.view_subscription_plans",
  viewTenantsInstitutes: "subscription_billing.view_tenants_institutes",
} as const;

// Single source of truth for which permission key gates each tab's route and visibility.
export const subscriptionBillingTabPermissionKeys: Record<SubscriptionBillingTabId, string> = {
  "tenants-institutes": subscriptionBillingPermissions.viewTenantsInstitutes,
  "subscription-plans": subscriptionBillingPermissions.viewSubscriptionPlans,
  "coupon-codes": subscriptionBillingPermissions.viewCouponCodes,
  "agreement-keys": subscriptionBillingPermissions.viewAgreementKeys,
};

// Single source of truth for which permission gates each Create New modal option.
// Plan/coupon/agreement-key creation all share the one `create` action under subscription_billing.
export const subscriptionBillingCreateOptionPermissionKeys: Record<
  SubscriptionBillingCreateOptionId,
  string
> = {
  "subscription-plan": subscriptionBillingPermissions.create,
  "coupon-code": subscriptionBillingPermissions.create,
  "agreement-key": subscriptionBillingPermissions.create,
};

export const SUBSCRIPTION_BILLING_TABS: SubscriptionBillingTab[] = [
  {
    id: "tenants-institutes",
    supportsCreateAction: false,
  },
  {
    id: "subscription-plans",
    supportsCreateAction: true,
  },
  {
    id: "coupon-codes",
    supportsCreateAction: true,
  },
  {
    id: "agreement-keys",
    supportsCreateAction: true,
  },
];

// TODO(EPIC-6 institutes API): replace this dummy data with the backend tenants/institutes API.
export const fallbackTenantsInstitutes: TenantInstituteSubscription[] = [
  {
    id: "tenant-institute-1",
    assignedUser: emptyAssignedUser,
    assignedUsers: [],
    billingEmail: "billing@greenvalley.edu",
    billingPhone: "+91 98765 43210",
    city: "Nagpur",
    instituteId: "green-valley-school",
    instituteName: "Green Valley School",
    instituteSubtype: "CBSE",
    instituteType: "School",
    isActive: false,
    planName: "Trial",
    registrationDate: "2020-03-15",
    renewalDate: "2026-07-28",
    signupProgress: "Completed",
    state: "Maharashtra",
    status: "trial",
    tenantId: "green-valley-trust",
    tenantName: "Green Valley Trust",
    tenantType: "Green Valley Trust",
    updatedAt: "2026-06-14T09:42:00",
  },
  {
    id: "tenant-institute-2",
    assignedUser: emptyAssignedUser,
    assignedUsers: [],
    billingEmail: "admin@xyzacademy.in",
    billingPhone: "+91 91234 56780",
    city: "Pune",
    instituteId: "xyz-academy",
    instituteName: "XYZ Academy",
    instituteSubtype: "JEE",
    instituteType: "Coaching",
    isActive: true,
    planName: "Not Subscribed",
    registrationDate: "2021-08-22",
    renewalDate: null,
    signupProgress: "3 of 10 Super Admins",
    state: "Maharashtra",
    status: "past_due",
    tenantId: "xyz-education",
    tenantName: "XYZ Education",
    tenantType: "XYZ Education",
    updatedAt: "2026-06-12T14:20:00",
  },
  {
    id: "tenant-institute-3",
    assignedUser: emptyAssignedUser,
    assignedUsers: [],
    billingEmail: "accounts@pqrcollege.ac.in",
    billingPhone: "+91 90080 12345",
    city: "Bengaluru",
    instituteId: "pqr-college",
    instituteName: "PQR College",
    instituteSubtype: "Engineering",
    instituteType: "College",
    isActive: true,
    planName: "Not Subscribed",
    registrationDate: "2019-07-10",
    renewalDate: null,
    signupProgress: "8 of 10 Module Setup",
    state: "Karnataka",
    status: "past_due",
    tenantId: "pqr-foundation",
    tenantName: "PQR Foundation",
    tenantType: "PQR Foundation",
    updatedAt: "2026-06-10T16:05:00",
  },
  {
    id: "tenant-institute-4",
    assignedUser: emptyAssignedUser,
    assignedUsers: [],
    billingEmail: "finance@jdcollege.edu",
    billingPhone: "+91 98200 55678",
    city: "Mumbai",
    instituteId: "jd-college",
    instituteName: "JD College",
    instituteSubtype: "Engineering",
    instituteType: "College",
    isActive: true,
    planName: "Enterprise",
    registrationDate: "2018-11-05",
    renewalDate: "2027-06-28",
    signupProgress: "Completed",
    state: "Maharashtra",
    status: "active",
    tenantId: "jd-education-group",
    tenantName: "JD Education Group",
    tenantType: "JD Education Group",
    updatedAt: "2026-06-28T10:00:00",
  },
];

export const SUBSCRIPTION_PLAN_STEP_ORDER: SubscriptionPlanStepId[] = [
  "plan-info",
  "pricing",
  "storage",
  "user-limits",
  "ai-credits",
  "trial-days",
  "features",
];

// Fallback used only when the signup-progress API does not return step-level rows.
export const fallbackInstituteDetailSignupSteps: InstituteDetailSignupStep[] = [
  { id: "basic-information", label: "Basic Information", status: "Completed" },
  { id: "more-details", label: "More Details", status: "Completed" },
  { id: "super-admins", label: "Super Admins", status: "Completed" },
  { id: "logo-theme", label: "Logo and Theme", status: "Completed" },
  { id: "physical-address", label: "Physical Address", status: "Completed" },
  { id: "terms-conditions", label: "Terms & Conditions", status: "Pending" },
  { id: "module-setup", label: "Module Setup", status: "Pending" },
  { id: "free-trial", label: "Free Trial", status: "Pending" },
];

// Fallback used only when centralized audit/activity API data is unavailable.
export const fallbackInstituteDetailActivity: InstituteDetailActivity[] = [];

// TODO(EPIC-6 documents API): replace dummy documents with documents API.
export const fallbackInstituteDetailDocuments: InstituteDetailDocument[] = [
  {
    date: "9/16/2026, 01:00 AM",
    id: "agreement-one",
    name: "Agreement-one.pdf",
    size: "130 MB",
    uploadedBy: "John Doe",
  },
  {
    date: "9/16/2026, 02:00 AM",
    id: "agreement-two",
    name: "Agreement-two.pdf",
    size: "130 MB",
    uploadedBy: "John Doe",
  },
  {
    date: "9/16/2026, 03:00 AM",
    id: "agreement-four",
    name: "Agreement-four.pdf",
    size: "130 MB",
    uploadedBy: "John Doe",
  },
];

// TODO(EPIC-6 ToS API): replace dummy ToS list with accepted ToS API.
export const fallbackInstituteDetailTos: InstituteDetailTos[] = [
  { acceptedDate: "9/16/2024", id: "tos-2", title: "ToS v2.0", version: "v2.0" },
  { acceptedDate: "9/16/2024", id: "tos-1", title: "ToS v1.0", version: "v1.0" },
];

export const subscriptionBillingFormStatusValues = {
  active: "Active",
  inactive: "Inactive",
} as const satisfies Record<"active" | "inactive", SubscriptionBillingFormStatus>;

export const subscriptionBillingDefaultFormStatus: SubscriptionBillingFormStatus =
  subscriptionBillingFormStatusValues.active;

export const getSubscriptionBillingStatusOptions = (translate: Translate) =>
  [
    {
      label: translate("app.subscriptionBilling.statuses.active"),
      value: subscriptionBillingFormStatusValues.active,
    },
    {
      label: translate("app.subscriptionBilling.statuses.inactive"),
      value: subscriptionBillingFormStatusValues.inactive,
    },
  ] as const;

export const getCouponCountryOptions = (translate: Translate) =>
  [
    { label: translate("app.subscriptionBilling.couponModal.countryPlaceholder"), value: "" },
    { label: "India", value: "India" },
    { label: "United States", value: "United States" },
    { label: "United Kingdom", value: "United Kingdom" },
  ] as const;

export const subscriptionPlanPriceFieldKeys = [
  { key: "monthlyPrice", labelKey: "app.subscriptionBilling.createPlan.pricing.basePriceMonthly" },
  { key: "yearlyPrice", labelKey: "app.subscriptionBilling.createPlan.pricing.basePriceYearly" },
] as const satisfies ReadonlyArray<{
  key: keyof Pick<SubscriptionPlanFormValues, "monthlyPrice" | "yearlyPrice">;
  labelKey: string;
}>;

export const subscriptionPlanCountryCurrencyOptions = [
  { country: "India", currency: "₹" },
  { country: "United States", currency: "$" },
  { country: "United Kingdom", currency: "£" },
] as const;

export const subscriptionPlanCurrencyByCountry = subscriptionPlanCountryCurrencyOptions.reduce<
  Record<string, string>
>((countryMap, option) => {
  countryMap[option.country] = option.currency;
  return countryMap;
}, {});

export const subscriptionPlanOptionMetadata =
  '{"scope":"global","platform":"web","type":"read","critical":false}';

export const defaultPlanFeatures: SubscriptionPlanFormValues["features"] = [
  { id: "feature-storage", label: "15 GB Storage" },
  { id: "feature-people", label: "1000 People Limit" },
  { id: "feature-students", label: "Up to 1,000 students" },
  { id: "feature-support", label: "Priority customer support" },
];

export interface CreateSubscriptionBillingOptionsParams {
  onCreateAgreementKey: () => void;
  onCreateCoupon: () => void;
  onCreatePlan: () => void;
}

export interface SubscriptionBillingCreateOption {
  id: SubscriptionBillingCreateOptionId;
  descriptionKey: string;
  icon: React.ReactNode;
  labelKey: string;
  onSelect: () => void;
}

export const createSubscriptionBillingOptions = ({
  onCreateAgreementKey,
  onCreateCoupon,
  onCreatePlan,
}: CreateSubscriptionBillingOptionsParams): SubscriptionBillingCreateOption[] => [
  {
    id: "subscription-plan",
    descriptionKey: "app.subscriptionBilling.create.options.subscription-plan.description",
    icon: React.createElement(ReceiptText, { size: 34 }),
    labelKey: "app.subscriptionBilling.create.options.subscription-plan.label",
    onSelect: onCreatePlan,
  },
  {
    id: "coupon-code",
    descriptionKey: "app.subscriptionBilling.create.options.coupon-code.description",
    icon: React.createElement(Percent, { size: 34 }),
    labelKey: "app.subscriptionBilling.create.options.coupon-code.label",
    onSelect: onCreateCoupon,
  },
  {
    id: "agreement-key",
    descriptionKey: "app.subscriptionBilling.create.options.agreement-key.description",
    icon: React.createElement(KeyRound, { size: 34 }),
    labelKey: "app.subscriptionBilling.create.options.agreement-key.label",
    onSelect: onCreateAgreementKey,
  },
];
