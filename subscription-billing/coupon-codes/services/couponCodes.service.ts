/* eslint-disable unused-imports/no-unused-vars */

import BaseApi from "../../../../../services/base-api";
import { fetchInstituteOptionSet } from "../../../modules/services/setupOptionsApi";
import * as SharedApi from "../../shared/services/subscriptionBillingApi";
import {
  ApiCouponCode,
  SubscriptionBillingListQuery,
} from "../../shared/services/subscriptionBillingApi";
import { CouponCode, CouponCodeFormValues } from "../types/couponCodes.types";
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

export const mapCoupon = (record: ApiCouponCode): CouponCode => ({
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

export const toCouponPayload = async (
  values: CouponCodeFormValues,
  options: { includeCode?: boolean } = {},
) => {
  const setupScope = await resolveSetupScope(values.type, values.subtype);
  const discountValue = Number(String(values.discountLabel).replace(/[^\d.]/g, "") || 0);
  const includeCode = options.includeCode !== false;
  // Backend createCouponBodySchema requires a positive max_usage_limit, so create
  // defaults the optional blank field to 1; update omits it to keep the stored value.
  const maxUsageLimit = parseOptionalInteger(values.maxLimit, 1) ?? (includeCode ? 1 : null);
  const countryCode = countryToCode(values.country);
  const description = values.planName || null;

  return {
    ...setupScope,
    ...(includeCode ? { coupon_code: values.code.trim() } : {}),
    ...(countryCode ? { country_code: countryCode } : {}),
    ...(description ? { description } : {}),
    discount_type: "percentage",
    discount_value: discountValue,
    ...(maxUsageLimit !== null ? { max_usage_limit: maxUsageLimit } : {}),
    metadata: {},
    status: normalizeStatus(values.status),
    ...(values.validFrom ? { valid_from: values.validFrom } : {}),
    ...(values.validUntil ? { valid_until: values.validUntil } : {}),
  };
};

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
        await toCouponPayload(payload, { includeCode: false }),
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
