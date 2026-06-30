import type {
  InstituteDetailActivity,
  InstituteDetailDocument,
  InstituteDetailSignupStep,
  InstituteDetailTos,
  SubscriptionBillingTab,
  SubscriptionBillingTabId,
  SubscriptionPlanFormValues,
  SubscriptionPlanStepId,
  TenantInstituteSubscription,
} from "../types/subscriptionBilling.types";

export const subscriptionBillingPermissions = {
  auditView: "subscription_billing.audit_view",
  create: "subscription_billing.create",
  deactivate: "subscription_billing.deactivate",
  delete: "subscription_billing.delete",
  edit: "subscription_billing.edit",
  revoke: "subscription_billing.revoke",
  supportUpdate: "subscription_billing.support_update",
  validate: "subscription_billing.validate",
  view: "subscription_billing.view",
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

// TODO(EPIC-6 institutes API): replace this dummy data with the backend tenants/institutes API.
export const fallbackTenantsInstitutes: TenantInstituteSubscription[] = [
  {
    id: "tenant-institute-1",
    assignedUser: {
      email: "ananya.sharma@greenvalley.edu",
      name: "Ananya Sharma",
      phone: "+91 98765 43210",
    },
    billingEmail: "billing@greenvalley.edu",
    city: "Nagpur",
    instituteId: "green-valley-school",
    instituteName: "Green Valley School",
    instituteSubtype: "CBSE",
    instituteType: "School",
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
    assignedUser: {
      email: "rahul.mehra@xyzacademy.in",
      name: "Rahul Mehra",
      phone: "+91 99887 76655",
    },
    billingEmail: "admin@xyzacademy.in",
    city: "Pune",
    instituteId: "xyz-academy",
    instituteName: "XYZ Academy",
    instituteSubtype: "JEE",
    instituteType: "Coaching",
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
    assignedUser: {
      email: "meera.iyer@pqrcollege.ac.in",
      name: "Meera Iyer",
      phone: "+91 91234 56780",
    },
    billingEmail: "accounts@pqrcollege.ac.in",
    city: "Bengaluru",
    instituteId: "pqr-college",
    instituteName: "PQR College",
    instituteSubtype: "Engineering",
    instituteType: "College",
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
    assignedUser: {
      email: "kavita.rao@jdcollege.edu",
      name: "Kavita Rao",
      phone: "+91 90000 11122",
    },
    billingEmail: "finance@jdcollege.edu",
    city: "Mumbai",
    instituteId: "jd-college",
    instituteName: "JD College",
    instituteSubtype: "Engineering",
    instituteType: "College",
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

export const subscriptionBillingLabels = {
  actionsHeader: "ACTIONS",
  addNew: "Add New",
  create: "Create",
  done: "Done",
  filter: "Filter",
  save: "Save",
  saveAndContinue: "Save & Next",
} as const;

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
export const fallbackInstituteDetailActivity: InstituteDetailActivity[] = [
  {
    id: "activity-1",
    title: "Subscription Activated",
    time: "08 Nov 2025, 10:20 AM",
    tone: "blue",
  },
  {
    id: "activity-2",
    title: "Agreement Uploaded",
    time: "08 Nov 2025, 9:00 AM",
    tone: "green",
  },
  {
    id: "activity-3",
    title: "Verification Approved",
    time: "07 Nov 2025, 5:30 PM",
    tone: "slate",
  },
  {
    id: "activity-4",
    title: "Trial Extended by 7 days",
    time: "07 Nov 2025, 4:00 PM",
    tone: "violet",
  },
];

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

export const defaultPlanFeatures: SubscriptionPlanFormValues["features"] = [
  { id: "feature-storage", label: "15 GB Storage" },
  { id: "feature-people", label: "1000 People Limit" },
  { id: "feature-students", label: "Up to 1,000 students" },
  { id: "feature-support", label: "Priority customer support" },
];
