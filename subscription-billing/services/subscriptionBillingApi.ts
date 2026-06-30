import BaseApi from "../../../../services/base-api";
import {
  fetchInstituteOptionSet,
  getCachedInstituteOptionDetails,
  getCachedInstituteOptionLookup,
} from "../../modules/services/setupOptionsApi";
import type {
  AgreementKey,
  AgreementKeyFormValues,
  CouponCode,
  CouponCodeFormValues,
  SubscriptionPlan,
  SubscriptionPlanFormValues,
  SubscriptionPlanOption,
  TenantInstituteSubscription,
} from "../types/subscriptionBilling.types";

const subscriptionBillingEndpoints = {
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

const cleanParams = (params: SubscriptionBillingListQuery = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && String(value).trim() !== "",
    ),
  );

const getErrorMessage = (payload: unknown) => {
  if (!payload || typeof payload !== "object") {
    return "Something went wrong.";
  }

  const envelope = payload as Record<string, unknown>;
  const message = envelope.message;

  if (Array.isArray(message)) {
    return message.join(", ");
  }

  return typeof message === "string" ? message : String(envelope.error || "Something went wrong.");
};

const unwrapData = <T>(response: ApiEnvelope<T> | unknown): T => {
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

const unwrapList = <T>(response: ApiEnvelope<ApiListPayload<T>> | unknown): T[] => {
  const payload = unwrapData<ApiListPayload<T>>(response);

  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  return payload.data ?? payload.items ?? payload.rows ?? payload.results ?? [];
};

const getDateOnly = (value: unknown) => {
  if (!value) {
    return null;
  }

  return String(value).slice(0, 10);
};

const toCents = (value: unknown) => Math.round(Number(value || 0) * 100);

const fromCentsInput = (value: string) => Number(value || 0);

const parseInteger = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : fallback;
};

const currencyToCode = (value: string) => currencySymbolToCode[value] ?? value;

const countryToCode = (value: string) => countryLabelToCode[value] ?? (value || null);

const codeToCountry = (value: unknown) =>
  countryCodeToLabel[String(value || "")] ?? String(value || "");

const toStorageMb = (value: string) => parseInteger(value.replace(/[^\d]/g, ""), 0) * 1024;

const storageMbToLabel = (value: unknown) => {
  const mb = parseInteger(value, 0);
  return mb > 0 ? `${Math.round(mb / 1024)} GB` : "-";
};

const optionDefaultValue = (options: SubscriptionPlanOption[]) =>
  options.find((option) => option.isDefault)?.value ?? options[0]?.value ?? "";

const normalizeStatus = (value: string) => value.toLowerCase();

const normalizeFeatureKey = (label: string, index: number) => {
  const key = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

  return key || `feature_${index + 1}`;
};

const resolveOptionValue = (value: string, options: Array<{ label: string; value: string }>) => {
  const normalized = value.trim().toLowerCase();
  const match = options.find(
    (option) =>
      option.value.trim().toLowerCase() === normalized ||
      option.label.trim().toLowerCase() === normalized,
  );

  return match?.value ?? value;
};

const normalizeLookupKey = (value?: string | number | null) =>
  String(value ?? "").trim().toLowerCase();

const getSetupTypeDisplayLabel = (value?: string | number | null) => {
  const rawValue = String(value ?? "").trim();
  const { typeLabelByValue } = getCachedInstituteOptionLookup();
  const details = getCachedInstituteOptionDetails();
  const normalizedValue = normalizeLookupKey(rawValue);

  return (
    details.typeLabelById[rawValue] ||
    typeLabelByValue[rawValue] ||
    Object.values(typeLabelByValue).find(
      (label) => normalizeLookupKey(label) === normalizedValue,
    ) ||
    rawValue
  );
};

const getSetupSubtypeDisplayLabel = (value?: string | number | null) => {
  const rawValue = String(value ?? "").trim();
  const { subtypeLabelByValue } = getCachedInstituteOptionLookup();
  const details = getCachedInstituteOptionDetails();
  const normalizedValue = normalizeLookupKey(rawValue);

  return (
    details.subtypeLabelById[rawValue] ||
    subtypeLabelByValue[rawValue] ||
    Object.values(subtypeLabelByValue).find(
      (label) => normalizeLookupKey(label) === normalizedValue,
    ) ||
    rawValue
  );
};

const resolveSetupScope = async (typeValue?: string, subtypeValue?: string) => {
  const optionSet = await fetchInstituteOptionSet();
  const details = getCachedInstituteOptionDetails();
  const resolvedTypeValue =
    typeValue && typeValue.trim()
      ? resolveOptionValue(typeValue, optionSet.instituteTypeOptions)
      : (optionSet.instituteTypeOptions[0]?.value ?? "");
  const resolvedSubtypeValue =
    subtypeValue && subtypeValue.trim()
      ? resolveOptionValue(subtypeValue, optionSet.instituteSubtypeOptions)
      : (optionSet.instituteSubtypeOptions[0]?.value ?? "");
  const setupTypeId = UUID_PATTERN.test(resolvedTypeValue)
    ? resolvedTypeValue
    : details.subtypeTypeIdByValue[resolvedSubtypeValue] ||
      details.typeIdByValue[resolvedTypeValue] ||
      details.typeIdByLabel[normalizeLookupKey(typeValue)];
  const setupSubtypeId = Number(
    details.subtypeIdByValue[resolvedSubtypeValue] ??
      details.subtypeIdByLabel[normalizeLookupKey(subtypeValue)] ??
      resolvedSubtypeValue,
  );

  if (!setupTypeId || !UUID_PATTERN.test(setupTypeId) || !Number.isInteger(setupSubtypeId)) {
    throw new Error("Select a valid institute type and sub type before saving.");
  }

  return {
    setup_subtype_id: setupSubtypeId,
    setup_type_id: setupTypeId,
  };
};

const getPlanPriceAmount = (prices: ApiSubscriptionPlanPrice[] | undefined, cycle: string) =>
  prices?.find((price) => price.billing_cycle === cycle && price.status !== "archived")
    ?.price_amount ?? 0;

const mapPlan = (record: ApiSubscriptionPlan): SubscriptionPlan => {
  const prices = record.prices ?? [];
  const firstLimit = Array.isArray(record.limits) ? record.limits[0] : undefined;
  const customLimits = firstLimit?.custom_limits ?? {};
  const defaultStorage = firstLimit?.storage_limit_mb
    ? storageMbToLabel(firstLimit.storage_limit_mb)
    : "";

  return {
    id: String(record.id),
    aiCreditLimit: firstLimit?.ai_credit_limit ?? undefined,
    aiCreditOptions: customLimits.ai_credit_options,
    billingCycle: record.billing_cycle === "yearly" ? "yearly" : "monthly",
    country: codeToCountry(prices[0]?.country_code),
    currency: record.currency_code ?? prices[0]?.currency_code ?? "INR",
    defaultPeopleLimit: firstLimit?.max_users ?? 0,
    defaultStorageLabel: defaultStorage,
    description: record.description ?? "",
    displayOrder: record.display_order,
    features: record.features?.map((feature) => feature.feature_name).filter(Boolean) ?? [],
    halfYearlyPriceCents: toCents(getPlanPriceAmount(prices, "half_yearly")),
    instituteLimit: firstLimit?.max_institutes ?? null,
    monthlyPriceCents: toCents(getPlanPriceAmount(prices, "monthly") || record.starting_price || 0),
    name: record.plan_name ?? "",
    planCode: record.plan_code ?? "",
    priceCents: toCents(record.starting_price ?? getPlanPriceAmount(prices, "monthly")),
    quarterlyPriceCents: toCents(getPlanPriceAmount(prices, "quarterly")),
    status: (record.status ?? "inactive") as SubscriptionPlan["status"],
    storageOptions: customLimits.storage_options,
    subtype: getSetupSubtypeDisplayLabel(record.setup_subtype_id),
    trialDays: record.trial_days ?? 0,
    type: getSetupTypeDisplayLabel(record.setup_type_id),
    userLimitOptions: customLimits.user_limit_options,
    yearlyPriceCents: toCents(getPlanPriceAmount(prices, "yearly")),
  };
};

const mapCoupon = (record: ApiCouponCode): CouponCode => ({
  id: String(record.id),
  code: record.coupon_code ?? "",
  country: codeToCountry(record.country_code),
  discountLabel:
    record.discount_type === "percentage"
      ? `${record.discount_value ?? 0}%`
      : String(record.discount_value ?? 0),
  maxLimit: record.max_usage_limit ?? null,
  planName: record.description || "All Plans",
  status: (record.status ?? "inactive") as CouponCode["status"],
  subtype: getSetupSubtypeDisplayLabel(record.setup_subtype_id),
  type: getSetupTypeDisplayLabel(record.setup_type_id),
  validFrom: getDateOnly(record.valid_from),
  validUntil: getDateOnly(record.valid_until),
});

const mapAgreementKey = (record: ApiAgreementKey): AgreementKey => ({
  id: String(record.id),
  aiCredits: record.allowed_ai_credits ?? 0,
  branchCount: record.allowed_institute_count ?? 0,
  expiresAt: getDateOnly(record.expiry_at),
  issuedAt: getDateOnly(record.contract_start_date ?? record.created_at),
  keyName: record.agreement_name ?? record.agreement_key_prefix ?? "",
  status: (record.status ?? "inactive") as AgreementKey["status"],
  storageLimitLabel: storageMbToLabel(record.allowed_storage_limit_mb),
  tenantName: record.allowed_tenant_name ?? "Enterprise Onboarding",
  userLimit: record.allowed_user_limit ?? 0,
});

const mapTenantInstitute = (record: ApiTenantSubscription): TenantInstituteSubscription => {
  const planSnapshot = record.commercial_snapshot?.plan;

  return {
    id: String(record.id ?? record.tenant_subscription_id),
    assignedUser: {
      email: record.metadata?.assigned_user_email ?? record.metadata?.billing_email ?? "-",
      name: record.metadata?.assigned_user_name ?? "-",
      phone: record.metadata?.assigned_user_phone ?? "",
    },
    billingEmail: record.metadata?.billing_email ?? "-",
    city: record.metadata?.city ?? "",
    instituteId: String(record.institute_id ?? record.metadata?.institute_id ?? record.id ?? ""),
    instituteName:
      record.metadata?.institute_name ??
      record.institute?.name ??
      String(record.institute_id ?? ""),
    instituteSubtype: record.metadata?.institute_subtype ?? "-",
    instituteType: record.metadata?.institute_type ?? "-",
    planName: planSnapshot?.plan_name ?? record.plan?.planName ?? "-",
    registrationDate: getDateOnly(record.metadata?.registration_date),
    renewalDate: getDateOnly(record.end_at),
    signupProgress: record.metadata?.signup_progress ?? "-",
    state: record.metadata?.state ?? "",
    status:
      record.subscription_status === "trial_active"
        ? "trial"
        : record.subscription_status === "active"
          ? "active"
          : record.subscription_status === "expired"
            ? "past_due"
            : "cancelled",
    tenantId: String(record.tenant_id ?? record.metadata?.tenant_id ?? ""),
    tenantName:
      record.metadata?.tenant_name ?? record.tenant?.name ?? String(record.tenant_id ?? ""),
    tenantType: record.metadata?.tenant_type ?? record.metadata?.tenant_name ?? "-",
    updatedAt: getDateOnly(record.metadata?.updated_at),
  };
};

const buildPlanPrices = (values: SubscriptionPlanFormValues) => {
  const primaryCountryCode = countryToCode(values.country);
  const primaryCurrencyCode = currencyToCode(values.currency);
  const sections = [
    {
      country: primaryCountryCode,
      currency: primaryCurrencyCode,
      halfYearlyPrice: values.halfYearlyPrice,
      monthlyPrice: values.monthlyPrice,
      quarterlyPrice: values.quarterlyPrice,
      yearlyPrice: values.yearlyPrice,
    },
    ...values.pricingOptions.map((option) => ({
      country: countryToCode(option.country),
      currency: currencyToCode(option.currency),
      halfYearlyPrice: option.halfYearlyPrice,
      monthlyPrice: option.monthlyPrice,
      quarterlyPrice: option.quarterlyPrice,
      yearlyPrice: option.yearlyPrice,
    })),
  ];

  return sections.flatMap((section) =>
    [
      ["monthly", section.monthlyPrice],
      ["yearly", section.yearlyPrice],
    ]
      .filter(([, amount]) => String(amount ?? "").trim().length > 0)
      .map(([billingCycle, amount]) => ({
        billing_cycle: billingCycle,
        country_code: section.country,
        currency_code: section.currency,
        metadata: {},
        price_amount: fromCentsInput(String(amount)),
        status: "active",
      })),
  );
};

const toSubscriptionPlanPayload = async (values: SubscriptionPlanFormValues) => {
  const setupScope = await resolveSetupScope(values.type, values.subtype);
  const defaultStorage = optionDefaultValue(values.storageOptions);
  const defaultUsers = optionDefaultValue(values.userLimitOptions);
  const defaultAiCredits = optionDefaultValue(values.aiCreditOptions);

  return {
    ...setupScope,
    billing_cycle: values.billingCycle,
    description: values.description.trim() || null,
    features: values.features
      .map((feature) => feature.label.trim())
      .filter(Boolean)
      .map((featureName, index) => ({
        display_order: index + 1,
        feature_key: normalizeFeatureKey(featureName, index),
        feature_name: featureName,
        is_enabled: true,
        metadata: {},
      })),
    is_public: true,
    limits: {
      ai_credit_limit: parseInteger(defaultAiCredits, 0),
      custom_limits: {
        ai_credit_options: values.aiCreditOptions,
        storage_options: values.storageOptions,
        user_limit_options: values.userLimitOptions,
      },
      max_institutes: parseInteger(values.instituteCount, 0),
      max_users: parseInteger(defaultUsers, 0),
      metadata: {},
      storage_limit_mb: parseInteger(defaultStorage, 0) * 1024,
    },
    metadata: {},
    plan_code: values.planCode.trim(),
    plan_name: values.planName.trim(),
    prices: buildPlanPrices(values),
    status: normalizeStatus(values.status),
    trial_days: values.trialEnabled ? parseInteger(values.trialDays, 0) : 0,
  };
};

const toCouponPayload = async (values: CouponCodeFormValues) => {
  const setupScope = await resolveSetupScope(values.type, values.subtype);
  const discountValue = Number(String(values.discountLabel).replace(/[^\d.]/g, "") || 0);

  return {
    ...setupScope,
    country_code: countryToCode(values.country),
    coupon_code: values.code.trim(),
    description: values.planName || null,
    discount_type: "percentage",
    discount_value: discountValue,
    max_usage_limit: parseInteger(values.maxLimit, 1),
    metadata: {},
    status: normalizeStatus(values.status),
    valid_from: values.validFrom,
    valid_until: values.validUntil,
  };
};

const toAgreementKeyPayload = async (values: AgreementKeyFormValues) => {
  const setupScope = await resolveSetupScope();

  return {
    ...setupScope,
    agreement_name: values.keyName.trim(),
    allowed_ai_credits: parseInteger(values.aiCredits, 0),
    allowed_institute_count: parseInteger(values.branchCount, 0),
    allowed_storage_limit_mb: toStorageMb(values.storageLimitLabel),
    allowed_user_limit: parseInteger(values.userLimit, 0),
    billing_model: "custom_contract",
    commercial_metadata: {},
    contract_start_date: values.issuedAt || null,
    expiry_at: values.expiresAt,
    max_usage_limit: 1,
    metadata: {},
    status: normalizeStatus(values.status),
  };
};

export const listTenantsInstitutesRequest = async (
  params?: SubscriptionBillingListQuery,
): Promise<TenantInstituteSubscription[]> =>
  unwrapList<ApiTenantSubscription>(
    await BaseApi.get(subscriptionBillingEndpoints.tenants, {}, { params: cleanParams(params) }),
  ).map(mapTenantInstitute);

export const getTenantInstituteDetailRequest = (tenantId: string, instituteId: string) =>
  BaseApi.get(subscriptionBillingEndpoints.tenantInstituteDetail(tenantId, instituteId));

export const getSignupProgressRequest = (tenantId: string, instituteId: string) =>
  BaseApi.get(subscriptionBillingEndpoints.tenantSignupProgress(tenantId, instituteId));

export const createSupportActionRequest = (
  tenantId: string,
  instituteId: string,
  payload: Record<string, unknown>,
) => BaseApi.post(subscriptionBillingEndpoints.tenantSupportAction(tenantId, instituteId), payload);

export const listSubscriptionPlansRequest = async (
  params?: SubscriptionBillingListQuery,
): Promise<SubscriptionPlan[]> => {
  await fetchInstituteOptionSet();
  const rows = unwrapList<ApiSubscriptionPlan>(
    await BaseApi.get(subscriptionBillingEndpoints.plans, {}, { params: cleanParams(params) }),
  );
  const hydratedRows = await Promise.all(
    rows.map(async (row) => {
      if (row.prices || row.limits || row.features) {
        return row;
      }

      try {
        return unwrapData<ApiSubscriptionPlan>(
          await BaseApi.get(
            `${subscriptionBillingEndpoints.plans}/${row.id}`,
            {},
            { skipLoader: true },
          ),
        );
      } catch {
        return row;
      }
    }),
  );

  return hydratedRows.map(mapPlan);
};

export const getSubscriptionPlanRequest = async (id: string) => {
  await fetchInstituteOptionSet();
  return mapPlan(
    unwrapData<ApiSubscriptionPlan>(
      await BaseApi.get(`${subscriptionBillingEndpoints.plans}/${id}`),
    ),
  );
};

export const createSubscriptionPlanRequest = async (payload: SubscriptionPlanFormValues) => {
  await fetchInstituteOptionSet();
  return mapPlan(
    unwrapData<ApiSubscriptionPlan>(
      await BaseApi.post(
        subscriptionBillingEndpoints.plans,
        await toSubscriptionPlanPayload(payload),
      ),
    ),
  );
};

export const updateSubscriptionPlanRequest = async (
  id: string,
  payload: SubscriptionPlanFormValues,
) => {
  await fetchInstituteOptionSet();
  return mapPlan(
    unwrapData<ApiSubscriptionPlan>(
      await BaseApi.put(
        `${subscriptionBillingEndpoints.plans}/${id}`,
        await toSubscriptionPlanPayload(payload),
      ),
    ),
  );
};

export const updateSubscriptionPlanStatusRequest = (id: string, status: string, reason?: string) =>
  BaseApi.patch(`${subscriptionBillingEndpoints.plans}/${id}/status`, { reason, status });

export const deleteSubscriptionPlanRequest = (id: string, reason?: string) =>
  BaseApi.delete(`${subscriptionBillingEndpoints.plans}/${id}`, {}, { data: { reason } });

export const listCouponCodesRequest = async (
  params?: SubscriptionBillingListQuery,
): Promise<CouponCode[]> => {
  await fetchInstituteOptionSet();
  return unwrapList<ApiCouponCode>(
    await BaseApi.get(subscriptionBillingEndpoints.coupons, {}, { params: cleanParams(params) }),
  ).map(mapCoupon);
};

export const getCouponCodeRequest = async (id: string) => {
  await fetchInstituteOptionSet();
  return mapCoupon(
    unwrapData<ApiCouponCode>(await BaseApi.get(`${subscriptionBillingEndpoints.coupons}/${id}`)),
  );
};

export const createCouponCodeRequest = async (payload: CouponCodeFormValues) => {
  await fetchInstituteOptionSet();
  return mapCoupon(
    unwrapData<ApiCouponCode>(
      await BaseApi.post(subscriptionBillingEndpoints.coupons, await toCouponPayload(payload)),
    ),
  );
};

export const updateCouponCodeRequest = async (id: string, payload: CouponCodeFormValues) => {
  await fetchInstituteOptionSet();
  return mapCoupon(
    unwrapData<ApiCouponCode>(
      await BaseApi.put(
        `${subscriptionBillingEndpoints.coupons}/${id}`,
        await toCouponPayload(payload),
      ),
    ),
  );
};

export const updateCouponCodeStatusRequest = (id: string, status: string, reason?: string) =>
  BaseApi.patch(`${subscriptionBillingEndpoints.coupons}/${id}/status`, { reason, status });

export const deleteCouponCodeRequest = (id: string, reason?: string) =>
  BaseApi.delete(`${subscriptionBillingEndpoints.coupons}/${id}`, {}, { data: { reason } });

export const validateCouponCodeRequest = (payload: Record<string, unknown>) =>
  BaseApi.post(`${subscriptionBillingEndpoints.coupons}/validate`, payload);

export const listCouponRedemptionsRequest = (
  couponId: string,
  params?: SubscriptionBillingListQuery,
) => BaseApi.get(`${subscriptionBillingEndpoints.coupons}/${couponId}/redemptions`, {}, { params });

export const listAgreementKeysRequest = async (
  params?: SubscriptionBillingListQuery,
): Promise<AgreementKey[]> =>
  unwrapList<ApiAgreementKey>(
    await BaseApi.get(
      subscriptionBillingEndpoints.agreementKeys,
      {},
      { params: cleanParams(params) },
    ),
  ).map(mapAgreementKey);

export const getAgreementKeyRequest = async (id: string) =>
  mapAgreementKey(
    unwrapData<ApiAgreementKey>(
      await BaseApi.get(`${subscriptionBillingEndpoints.agreementKeys}/${id}`),
    ),
  );

export const createAgreementKeyRequest = async (payload: AgreementKeyFormValues) => {
  const record = unwrapData<ApiAgreementKey>(
    await BaseApi.post(
      subscriptionBillingEndpoints.agreementKeys,
      await toAgreementKeyPayload(payload),
    ),
  );

  return {
    ...mapAgreementKey(record),
    rawAgreementKey: record.agreement_key,
  };
};

export const updateAgreementKeyRequest = async (id: string, payload: AgreementKeyFormValues) =>
  mapAgreementKey(
    unwrapData<ApiAgreementKey>(
      await BaseApi.put(
        `${subscriptionBillingEndpoints.agreementKeys}/${id}`,
        await toAgreementKeyPayload(payload),
      ),
    ),
  );

export const updateAgreementKeyStatusRequest = (id: string, status: string, reason?: string) =>
  BaseApi.patch(`${subscriptionBillingEndpoints.agreementKeys}/${id}/status`, { reason, status });

export const deleteAgreementKeyRequest = (id: string, reason = "Deleted from Subscription Billing.") =>
  BaseApi.delete(`${subscriptionBillingEndpoints.agreementKeys}/${id}`, {}, { data: { reason } });

export const revokeAgreementKeyRequest = (
  id: string,
  revokeReason = "Revoked from Subscription Billing.",
) =>
  BaseApi.post(`${subscriptionBillingEndpoints.agreementKeys}/${id}/revoke`, {
    revoke_reason: revokeReason,
  });

export const validateAgreementKeyRequest = (payload: Record<string, unknown>) =>
  BaseApi.post(`${subscriptionBillingEndpoints.agreementKeys}/validate`, payload);

export const getTenantSubscriptionRequest = (tenantId: string, instituteId: string) =>
  BaseApi.get(subscriptionBillingEndpoints.tenantSubscription(tenantId, instituteId));

export const activateTenantSubscriptionRequest = (
  tenantId: string,
  instituteId: string,
  payload: Record<string, unknown>,
) =>
  BaseApi.post(
    `${subscriptionBillingEndpoints.tenantSubscription(tenantId, instituteId)}/activate`,
    payload,
  );

export const extendTenantSubscriptionTrialRequest = (
  tenantId: string,
  instituteId: string,
  payload: Record<string, unknown>,
) =>
  BaseApi.post(
    `${subscriptionBillingEndpoints.tenantSubscription(tenantId, instituteId)}/trial/extend`,
    payload,
  );

export const deactivateTenantSubscriptionRequest = (
  tenantId: string,
  instituteId: string,
  payload: Record<string, unknown>,
) =>
  BaseApi.post(
    `${subscriptionBillingEndpoints.tenantSubscription(tenantId, instituteId)}/deactivate`,
    payload,
  );

export const expireTenantSubscriptionRequest = (
  tenantId: string,
  instituteId: string,
  payload: Record<string, unknown>,
) =>
  BaseApi.post(
    `${subscriptionBillingEndpoints.tenantSubscription(tenantId, instituteId)}/expire`,
    payload,
  );

export const listTenantSubscriptionHistoryRequest = (
  tenantId: string,
  instituteId: string,
  params?: SubscriptionBillingListQuery,
) =>
  BaseApi.get(
    `${subscriptionBillingEndpoints.tenantSubscription(tenantId, instituteId)}/history`,
    {},
    { params },
  );

export const getTenantEntitlementRequest = (tenantId: string, instituteId: string) =>
  BaseApi.get(subscriptionBillingEndpoints.tenantEntitlement(tenantId, instituteId));

export const listSubscriptionAuditLogsRequest = (params?: SubscriptionBillingListQuery) =>
  BaseApi.get(subscriptionBillingEndpoints.auditLogs, {}, { params: cleanParams(params) });

export const getSubscriptionAuditLogRequest = (auditLogId: string) =>
  BaseApi.get(`${subscriptionBillingEndpoints.auditLogs}/${auditLogId}`);

export const getSubscriptionEntityActivityRequest = (
  entityType: string,
  entityId: string,
  params?: SubscriptionBillingListQuery,
) => BaseApi.get(`/admin/subscription/${entityType}/${entityId}/activity`, {}, { params });

interface ApiSubscriptionPlanPrice {
  billing_cycle?: string;
  country_code?: string | null;
  currency_code?: string;
  price_amount?: number;
  status?: string;
}

interface ApiSubscriptionPlanLimit {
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

interface ApiSubscriptionPlanFeature {
  feature_name: string;
}

interface ApiSubscriptionPlan {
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

interface ApiCouponCode {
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

interface ApiAgreementKey {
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

interface ApiTenantSubscription {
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
    assigned_user_email?: string;
    assigned_user_name?: string;
    assigned_user_phone?: string;
    billing_email?: string;
    city?: string;
    institute_id?: string;
    institute_subtype?: string;
    institute_type?: string;
    institute_name?: string;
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
