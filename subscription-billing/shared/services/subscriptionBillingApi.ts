// API boundary for EPIC-6 Subscription & Billing.
// Hooks call this service so components stay presentational and backend payload mapping remains centralized.
import {
  fetchInstituteOptionSet,
  getCachedInstituteOptionDetails,
  getCachedInstituteOptionLookup,
} from "../../../modules/services/setupOptionsApi";
import type { SubscriptionPlanOption } from "../../subscription-plans/types/subscriptionPlans.types";

export const subscriptionBillingEndpoints = {
  agreementKeys: "/admin/subscription/agreement-keys",
  auditLogs: "/admin/subscription/audit-logs",
  coupons: "/admin/subscription/coupons",
  moduleAccess: "/admin/subscription/module-access",
  plans: "/admin/subscription/plans",
  tenants: "/admin/subscription/tenants",
  tenantSubscription: (tenantId: string, instituteId: string) =>
    `/admin/subscription/tenants/${tenantId}/institutes/${instituteId}/subscription`,
  tenantEntitlement: (tenantId: string, instituteId: string) =>
    `/admin/subscription/tenants/${tenantId}/institutes/${instituteId}/entitlement`,
  tenantInstituteDetail: (tenantId: string, instituteId: string) =>
    `/admin/subscription/tenants/${tenantId}/institutes/${instituteId}`,
  tenantAssignedUsers: (tenantId: string, instituteId: string) =>
    `/admin/subscription/tenants/${tenantId}/institutes/${instituteId}/assigned-users`,
  tenantSignupProgress: (tenantId: string, instituteId: string) =>
    `/admin/subscription/tenants/${tenantId}/institutes/${instituteId}/signup-progress`,
  tenantSupportAction: (tenantId: string, instituteId: string) =>
    `/admin/subscription/tenants/${tenantId}/institutes/${instituteId}/support-actions`,
} as const;

export interface SubscriptionBillingListQuery {
  billing_cycle?: string;
  country_code?: string;
  limit?: number;
  page?: number;
  search?: string;
  setup_subtype_id?: number;
  setup_type_id?: string;
  sort_by?: string;
  sort_order?: "asc" | "desc" | "ASC" | "DESC";
  status?: string;
}

type ApiEnvelope<T> =
  | T
  | {
      data?: T;
      error?: unknown;
      message?: string | string[];
      status?: string;
      success?: boolean;
    };

type ApiListPayload<T> =
  | T[]
  | {
      data?: T[];
      items?: T[];
      pagination?: unknown;
      results?: T[];
      rows?: T[];
    };

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const invalidSetupScopeMessageKey =
  "app.subscriptionBilling.setupOptions.invalidTypeSubtype";

const currencySymbolToCode: Record<string, string> = {
  $: "USD",
  "£": "GBP",
  "₹": "INR",
};

const countryLabelToCode: Record<string, string> = {
  India: "IN",
  "United Kingdom": "GB",
  "United States": "US",
};

const countryCodeToLabel: Record<string, string> = Object.entries(countryLabelToCode).reduce<
  Record<string, string>
>((current, [label, code]) => {
  current[code] = label;
  return current;
}, {});

export const cleanParams = (params: SubscriptionBillingListQuery = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && String(value).trim() !== "",
    ),
  );

// Validator failures return field-level details in meta.errors; without them the
// user only sees the generic "Validation failed" message.
const getFieldErrorSummary = (envelope: Record<string, unknown>) => {
  const meta = envelope.meta;
  const errors =
    meta && typeof meta === "object" && Array.isArray((meta as { errors?: unknown }).errors)
      ? (meta as { errors: unknown[] }).errors
      : [];

  return errors
    .map((entry) => {
      if (!entry || typeof entry !== "object") {
        return "";
      }

      const detail = entry as { field?: unknown; message?: unknown };
      const field = typeof detail.field === "string" ? detail.field : "";
      const message = typeof detail.message === "string" ? detail.message : "";

      if (!message) {
        return field;
      }

      return field && !message.includes(field) ? `${field}: ${message}` : message;
    })
    .filter(Boolean)
    .join(", ");
};

const getErrorMessage = (payload: unknown) => {
  if (!payload || typeof payload !== "object") {
    return "Something went wrong.";
  }

  const envelope = payload as Record<string, unknown>;
  const message = envelope.message;
  const baseMessage = Array.isArray(message)
    ? message.join(", ")
    : typeof message === "string"
      ? message
      : String(envelope.error || "Something went wrong.");
  const fieldErrorSummary = getFieldErrorSummary(envelope);

  return fieldErrorSummary ? `${baseMessage} (${fieldErrorSummary})` : baseMessage;
};

export const unwrapData = <T>(response: ApiEnvelope<T> | unknown): T => {
  if (!response || typeof response !== "object") {
    return response as T;
  }

  const envelope = response as Record<string, unknown>;

  if (envelope.error || envelope.status === "error" || envelope.success === false) {
    throw new Error(getErrorMessage(envelope));
  }

  if ("data" in envelope) {
    return envelope.data as T;
  }

  return response as T;
};

export const unwrapList = <T>(response: ApiEnvelope<ApiListPayload<T>> | unknown): T[] => {
  const payload = unwrapData<ApiListPayload<T>>(response);

  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  return payload.data ?? payload.items ?? payload.rows ?? payload.results ?? [];
};

export const getDateOnly = (value: unknown) => {
  if (!value) {
    return null;
  }

  return String(value).slice(0, 10);
};

export const getString = (value: unknown, fallback = "") => {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number") {
    return String(value);
  }

  return fallback;
};

export const getRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

export const toCents = (value: unknown) => Math.round(Number(value || 0) * 100);

export const fromCentsInput = (value: string) => Number(value || 0);

export const parseInteger = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : fallback;
};

export const parseOptionalInteger = (value: unknown, fallback = 0) => {
  const normalized = String(value ?? "").trim();
  return normalized ? parseInteger(normalized, fallback) : null;
};

export const currencyToCode = (value: string) => currencySymbolToCode[value] ?? value;

export const countryToCode = (value: string) => countryLabelToCode[value] ?? (value || null);

export const codeToCountry = (value: unknown) =>
  countryCodeToLabel[String(value || "")] ?? String(value || "");

export const toStorageMb = (value: string) => parseInteger(value.replace(/[^\d]/g, ""), 0) * 1024;

export const storageMbToLabel = (value: unknown) => {
  const mb = parseInteger(value, 0);
  return mb > 0 ? `${Math.round(mb / 1024)} GB` : "-";
};

export const optionDefaultValue = (options: SubscriptionPlanOption[]) =>
  options.find((option) => option.isDefault)?.value ?? options[0]?.value ?? "";

export const normalizeStatus = (value: string) => value.toLowerCase();

export const normalizeFeatureKey = (label: string, index: number) => {
  const key = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  return key || `feature_${index + 1}`;
};

export const resolveOptionValue = (
  value: string,
  options: Array<{ label: string; value: string }>,
) => {
  const normalized = value.trim().toLowerCase();
  const match = options.find(
    (option) =>
      option.value.trim().toLowerCase() === normalized ||
      option.label.trim().toLowerCase() === normalized,
  );

  return match?.value ?? value;
};

export const normalizeLookupKey = (value?: string | number | null) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

export const getLabelByIdOrValue = (
  value: string,
  labelByValue: Record<string, string>,
  idByValue: Record<string, string>,
) => {
  const matchedValue =
    Object.entries(idByValue).find(
      ([, id]) => normalizeLookupKey(id) === normalizeLookupKey(value),
    )?.[0] ?? value;
  const normalizedValue = normalizeLookupKey(value);

  return (
    labelByValue[matchedValue] ||
    labelByValue[value] ||
    Object.values(labelByValue).find((label) => normalizeLookupKey(label) === normalizedValue) ||
    value
  );
};

export const getSetupTypeDisplayLabel = (value?: string | number | null) => {
  const rawValue = String(value ?? "").trim();
  const { typeLabelByValue } = getCachedInstituteOptionLookup();
  const details = getCachedInstituteOptionDetails();

  return getLabelByIdOrValue(rawValue, typeLabelByValue, details.typeIdByValue);
};

export const getSetupSubtypeDisplayLabel = (value?: string | number | null) => {
  const rawValue = String(value ?? "").trim();
  const { subtypeLabelByValue } = getCachedInstituteOptionLookup();
  const details = getCachedInstituteOptionDetails();

  return getLabelByIdOrValue(rawValue, subtypeLabelByValue, details.subtypeIdByValue);
};

export const resolveSetupScope = async (typeValue?: string, subtypeValue?: string) => {
  const optionSet = await fetchInstituteOptionSet();
  const details = getCachedInstituteOptionDetails();
  const resolvedTypeValue =
    typeValue && typeValue.trim()
      ? resolveOptionValue(typeValue, optionSet.instituteTypeOptions)
      : (optionSet.instituteTypeOptions[0]?.value ?? "");
  const resolvedTypeId = UUID_PATTERN.test(resolvedTypeValue)
    ? resolvedTypeValue
    : details.typeIdByValue[resolvedTypeValue];
  let resolvedSubtypeValue =
    subtypeValue && subtypeValue.trim()
      ? resolveOptionValue(subtypeValue, optionSet.instituteSubtypeOptions)
      : "";

  if (!resolvedSubtypeValue && resolvedTypeId) {
    const validSubtypes = details.subtypeOptionsByTypeId[resolvedTypeId] ?? [];
    resolvedSubtypeValue = validSubtypes[0]?.value ?? "";
  }

  const subtypeTypeId = details.subtypeTypeIdByValue[resolvedSubtypeValue];
  const setupTypeId = resolvedTypeId || subtypeTypeId;
  const setupSubtypeId = Number(
    details.subtypeIdByValue[resolvedSubtypeValue] ?? resolvedSubtypeValue,
  );

  if (
    !setupTypeId ||
    !UUID_PATTERN.test(setupTypeId) ||
    !Number.isInteger(setupSubtypeId) ||
    subtypeTypeId !== setupTypeId
  ) {
    throw new Error(invalidSetupScopeMessageKey);
  }

  return {
    setup_subtype_id: setupSubtypeId,
    setup_type_id: setupTypeId,
  };
};

export interface ApiSubscriptionPlanPrice {
  billing_cycle?: string;
  country_code?: string | null;
  currency_code?: string;
  price_amount?: number;
  status?: string;
}

export interface ApiSubscriptionPlanLimit {
  ai_credit_limit?: number;
  custom_limits?: {
    ai_credit_options?: SubscriptionPlanOption[];
    storage_options?: SubscriptionPlanOption[];
    user_limit_options?: SubscriptionPlanOption[];
  };
  max_institutes?: number | null;
  max_users?: number | null;
  storage_limit_mb?: number | null;
}

export interface ApiSubscriptionPlanFeature {
  feature_name: string;
}

export interface ApiSubscriptionPlan {
  billing_cycle?: string;
  currency_code?: string | null;
  description?: string | null;
  display_order?: number;
  features?: ApiSubscriptionPlanFeature[];
  id: string;
  limits?: ApiSubscriptionPlanLimit[];
  plan_code?: string;
  plan_name?: string;
  prices?: ApiSubscriptionPlanPrice[];
  setup_subtype_id?: number | string;
  setup_type_id?: string;
  starting_price?: number | null;
  status?: string;
  trial_days?: number;
}

export interface ApiCouponCode {
  country_code?: string | null;
  coupon_code?: string;
  description?: string | null;
  discount_type?: string;
  discount_value?: number;
  id: string;
  max_usage_limit?: number | null;
  setup_subtype_id?: number | string;
  setup_type_id?: string;
  status?: string;
  valid_from?: string | null;
  valid_until?: string | null;
}

export interface ApiAgreementKey {
  agreement_key?: string;
  agreement_key_prefix?: string;
  agreement_name?: string;
  allowed_ai_credits?: number | null;
  allowed_institute_count?: number | null;
  allowed_storage_limit_mb?: number | null;
  allowed_tenant_name?: string | null;
  allowed_user_limit?: number | null;
  contract_start_date?: string | null;
  created_at?: string | null;
  expiry_at?: string | null;
  id: string;
  max_usage_limit?: number | null;
  metadata?: Record<string, unknown>;
  status?: string;
}

export interface ApiAssignedUser {
  avatar_url?: string | null;
  avatarUrl?: string | null;
  email?: string;
  full_name?: string;
  fullName?: string;
  id?: string | number;
  name?: string;
  phone?: string;
  user_id?: string | number;
  userId?: string | number;
}

export interface ApiTenantSubscription {
  assigned_users?: ApiAssignedUser[];
  assignedUsers?: ApiAssignedUser[];
  assignedUser?: ApiAssignedUser | string | null;
  commercial_snapshot?: {
    plan?: {
      plan_name?: string;
    } | null;
  };
  end_at?: string | null;
  id?: string;
  institute?: {
    name?: string;
  };
  institute_id?: string;
  metadata?: {
    assigned_user_avatar_url?: string;
    assigned_user_email?: string;
    assigned_user_id?: string | number;
    assigned_user_ids?: Array<string | number>;
    assigned_user_name?: string;
    assigned_user_phone?: string;
    assigned_users?: ApiAssignedUser[];
    assignedUsers?: ApiAssignedUser[];
    billing_email?: string;
    billing_phone?: string;
    city?: string;
    deactivated_at?: string | null;
    institute_id?: string;
    institute_subtype?: string;
    institute_type?: string;
    institute_name?: string;
    is_active?: boolean;
    registration_date?: string;
    signup_progress?: string;
    state?: string;
    tenant_id?: string;
    tenant_name?: string;
    tenant_type?: string;
    updated_at?: string;
  };
  plan?: {
    planName?: string;
  };
  subscription_status?: string;
  tenant?: {
    name?: string;
  };
  tenant_id?: string;
  tenant_subscription_id?: string;
}
