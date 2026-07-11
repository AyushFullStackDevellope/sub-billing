/* eslint-disable unused-imports/no-unused-vars */

import BaseApi from "../../../../../services/base-api";
import { fetchInstituteOptionSet } from "../../../modules/services/setupOptionsApi";
import * as SharedApi from "../../shared/services/subscriptionBillingApi";
import {
  ApiSubscriptionPlan,
  ApiSubscriptionPlanPrice,
  SubscriptionBillingListQuery,
} from "../../shared/services/subscriptionBillingApi";
import { SubscriptionPlan, SubscriptionPlanFormValues } from "../types/subscriptionPlans.types";
// Note: add specific type imports later

const {
  subscriptionBillingEndpoints,
  cleanParams,
  unwrapData,
  unwrapList,
  getDateOnly,
  getString,
  getRecord,
  toCents,
  fromCentsInput,
  parseInteger,
  parseOptionalInteger,
  currencyToCode,
  countryToCode,
  codeToCountry,
  toStorageMb,
  storageMbToLabel,
  optionDefaultValue,
  normalizeStatus,
  normalizeFeatureKey,
  resolveOptionValue,
  normalizeLookupKey,
  getLabelByIdOrValue,
  getSetupTypeDisplayLabel,
  getSetupSubtypeDisplayLabel,
  resolveSetupScope,
} = SharedApi;

export const getPlanPriceAmount = (prices: ApiSubscriptionPlanPrice[] | undefined, cycle: string) =>
  prices?.find((price) => price.billing_cycle === cycle && price.status !== "archived")
    ?.price_amount ?? 0;

export const mapPlan = (record: ApiSubscriptionPlan): SubscriptionPlan => {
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
    instituteLimit: firstLimit?.max_institutes ?? null,
    monthlyPriceCents: toCents(getPlanPriceAmount(prices, "monthly") || record.starting_price || 0),
    name: record.plan_name ?? "",
    planCode: record.plan_code ?? "",
    priceCents: toCents(record.starting_price ?? getPlanPriceAmount(prices, "monthly")),
    status: (record.status ?? "inactive") as SubscriptionPlan["status"],
    storageOptions: customLimits.storage_options,
    subtype: getSetupSubtypeDisplayLabel(record.setup_subtype_id),
    trialDays: record.trial_days ?? 0,
    type: getSetupTypeDisplayLabel(record.setup_type_id),
    userLimitOptions: customLimits.user_limit_options,
    yearlyPriceCents: toCents(getPlanPriceAmount(prices, "yearly")),
  };
};

export const buildPlanPrices = (values: SubscriptionPlanFormValues) => {
  const primaryCountryCode = countryToCode(values.country);
  const primaryCurrencyCode = currencyToCode(values.currency);
  const sections = [
    {
      country: primaryCountryCode,
      currency: primaryCurrencyCode,
      monthlyPrice: values.monthlyPrice,
      yearlyPrice: values.yearlyPrice,
    },
    ...values.pricingOptions.map((option) => ({
      country: countryToCode(option.country),
      currency: currencyToCode(option.currency),
      monthlyPrice: option.monthlyPrice,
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

export const toSubscriptionPlanPayload = async (values: SubscriptionPlanFormValues) => {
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
