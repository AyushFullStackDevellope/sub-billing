import type {
  SubscriptionBillingTab,
  SubscriptionBillingTabId,
  SubscriptionPlanFormValues,
  SubscriptionPlanOption,
  SubscriptionPlanStepId,
} from "../types/subscriptionBilling.types";

export const subscriptionBillingPermissions = {
  agreement: {
    create: "subscription_billing.agreement.create",
    delete: "subscription_billing.agreement.delete",
    view: "subscription_billing.agreement.view",
  },
  coupon: {
    create: "subscription_billing.coupon.create",
    delete: "subscription_billing.coupon.delete",
    view: "subscription_billing.coupon.view",
  },
  institues: {
    create: "subscription_billing.institues.create",
    deactivate: "subscription_billing.institues.deactivate",
    detail: "subscription_billing.institues.detail",
    edit: "subscription_billing.institues.edit",
    list: "subscription_billing.institues.list",
    share: "subscription_billing.institues.share",
  },
  subscriptions: {
    create: "subscription_billing.subscriptions.create",
    deactivate: "subscription_billing.subscriptions.deactivate",
    delete: "subscription_billing.subscriptions.delete",
    detail: "subscription_billing.subscriptions.detail",
    edit: "subscription_billing.subscriptions.edit",
    list: "subscription_billing.subscriptions.list",
  },
} as const;

export const SUBSCRIPTION_BILLING_TABS: SubscriptionBillingTab[] = [
  {
    id: "tenants-institutes",
    label: "Tenants & Institutes",
    supportsCreateAction: false,
  },
  {
    id: "subscription-plans",
    label: "Subscription Plans",
    supportsCreateAction: true,
  },
  {
    id: "coupon-codes",
    label: "Coupon Codes",
    supportsCreateAction: true,
  },
  {
    id: "agreement-keys",
    label: "Agreement Keys",
    supportsCreateAction: true,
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

export const subscriptionBillingLabels = {
  actionsHeader: "ACTIONS",
  addNew: "Add New",
  create: "Create",
  done: "Done",
  filter: "Filter",
  save: "Save",
  saveAndContinue: "Save & Next",
} as const;

export const subscriptionBillingHeaderTitles = {
  tenantsInstitutes: "Tenants & Institutes",
  agreementKeys: "Agreement Keys",
  couponCodes: "Coupon Codes",
  subscriptionPlans: "Subscription Plans",
} as const;

export const subscriptionBillingListHeaderConfig: Record<
  SubscriptionBillingTabId,
  {
    placeholder: string;
    title: string;
  }
> = {
  "agreement-keys": {
    placeholder: "Search agreement keys",
    title: subscriptionBillingHeaderTitles.agreementKeys,
  },
  "coupon-codes": {
    placeholder: "Search coupons",
    title: subscriptionBillingHeaderTitles.couponCodes,
  },
  "subscription-plans": {
    placeholder: "Search plans",
    title: subscriptionBillingHeaderTitles.subscriptionPlans,
  },
  "tenants-institutes": {
    placeholder: "Search tenants, institutes, plans",
    title: subscriptionBillingHeaderTitles.tenantsInstitutes,
  },
};

export const subscriptionPlanInfoPlaceholders = {
  description: "Short description of the plan",
  instituteCount: "Enter institute count",
  planCode: "PLAN_CODE",
  planCodeHelper: "Auto-generated from plan name",
  planCodeUniqueError: "Plan code must be unique",
  planName: "e.g, Basics, Pro, Enterprise",
} as const;

export const subscriptionPlanInstituteTypeOptions = [
  { label: "Select institute type", value: "" },
  { label: "School", value: "School" },
  { label: "College", value: "College" },
  { label: "Institute", value: "Institute" },
  { label: "University", value: "University" },
] as const;

export const subscriptionPlanSubtypeOptions = [
  { label: "Select institute sub type", value: "" },
  { label: "General School", value: "General School" },
  { label: "Engineering College", value: "Engineering College" },
  { label: "Degree College", value: "Degree College" },
  { label: "Coaching Institute", value: "Coaching Institute" },
] as const;

export const subscriptionBillingStatusOptions = [
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
] as const;

export const subscriptionBillingFormDefaults = {
  activeStatus: "Active",
  agreementKey: "AGREEMENT.KEY",
  couponMaxLimit: "09",
  defaultPlanName: "Basic Plan",
} as const;

export const couponTypeOptions = [
  { label: "Select type", value: "" },
  { label: "School", value: "School" },
  { label: "College", value: "College" },
  { label: "Coaching", value: "Coaching" },
] as const;

export const couponSubtypeOptions = [
  { label: "Select sub type", value: "" },
  { label: "General School", value: "General School" },
  { label: "Engineering College", value: "Engineering College" },
  { label: "Degree College", value: "Degree College" },
  { label: "Coaching Institute", value: "Coaching Institute" },
] as const;

export const couponCountryOptions = [
  { label: "Select country", value: "" },
  { label: "India", value: "India" },
  { label: "United States", value: "United States" },
  { label: "United Kingdom", value: "United Kingdom" },
] as const;

export const subscriptionPlanPriceFields = [
  { key: "monthlyPrice", label: "Base Price (Monthly)" },
  { key: "yearlyPrice", label: "Base Price (Yearly)" },
  { key: "quarterlyPrice", label: "Base Price (Quarterly)" },
  { key: "halfYearlyPrice", label: "Base Price (Half Yearly)" },
] as const satisfies ReadonlyArray<{
  key: keyof Pick<
    SubscriptionPlanFormValues,
    "halfYearlyPrice" | "monthlyPrice" | "quarterlyPrice" | "yearlyPrice"
  >;
  label: string;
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

export const defaultStorageOptions: SubscriptionPlanOption[] = [
  {
    id: "storage-15",
    displayLabel: "15 GB (Included)",
    extraPrice: "0",
    isDefault: true,
    metadata: subscriptionPlanOptionMetadata,
    value: "15",
  },
  {
    id: "storage-30",
    displayLabel: "30 GB",
    extraPrice: "1000",
    isDefault: false,
    metadata: subscriptionPlanOptionMetadata,
    value: "30",
  },
  {
    id: "storage-50",
    displayLabel: "50 GB",
    extraPrice: "2000",
    isDefault: false,
    metadata: subscriptionPlanOptionMetadata,
    value: "50",
  },
  {
    id: "storage-100",
    displayLabel: "100 GB",
    extraPrice: "3000",
    isDefault: false,
    metadata: subscriptionPlanOptionMetadata,
    value: "100",
  },
];

export const defaultUserLimitOptions: SubscriptionPlanOption[] = [
  {
    id: "user-1000",
    displayLabel: "1000 People",
    extraPrice: "0",
    isDefault: true,
    metadata: subscriptionPlanOptionMetadata,
    value: "1000",
  },
  {
    id: "user-2000",
    displayLabel: "2000 People",
    extraPrice: "1000",
    isDefault: false,
    metadata: subscriptionPlanOptionMetadata,
    value: "2000",
  },
  {
    id: "user-5000",
    displayLabel: "5000 People",
    extraPrice: "2000",
    isDefault: false,
    metadata: subscriptionPlanOptionMetadata,
    value: "5000",
  },
];

export const defaultAiCreditOptions: SubscriptionPlanOption[] = [
  {
    id: "ai-5000",
    displayLabel: "5000 AI Credits",
    extraPrice: "0",
    isDefault: true,
    metadata: subscriptionPlanOptionMetadata,
    value: "5000",
  },
  {
    id: "ai-10000",
    displayLabel: "10000 AI Credits",
    extraPrice: "1000",
    isDefault: false,
    metadata: subscriptionPlanOptionMetadata,
    value: "10000",
  },
  {
    id: "ai-25000",
    displayLabel: "25000 AI Credits",
    extraPrice: "2500",
    isDefault: false,
    metadata: subscriptionPlanOptionMetadata,
    value: "25000",
  },
];

export const defaultPlanFeatures: SubscriptionPlanFormValues["features"] = [
  { id: "feature-storage", label: "15 GB Storage" },
  { id: "feature-people", label: "1000 People Limit" },
  { id: "feature-students", label: "Up to 1,000 students" },
  { id: "feature-support", label: "Priority customer support" },
];
