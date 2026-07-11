/* eslint-disable unused-imports/no-unused-vars */

import BaseApi from "../../../../../services/base-api";
import * as SharedApi from "../../shared/services/subscriptionBillingApi";
import {
  ApiAgreementKey,
  SubscriptionBillingListQuery,
} from "../../shared/services/subscriptionBillingApi";
import { AgreementKey, AgreementKeyFormValues } from "../types/agreementKeys.types";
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
} = SharedApi;

export const mapAgreementKey = (record: ApiAgreementKey): AgreementKey => ({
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

// Agreement Keys are not scoped by institute type/subtype, so the payload must
// never include setup_type_id / setup_subtype_id (that scope logic belongs to the
// Coupon and Plan flows only). The create/update body schemas also reject unknown
// keys and do not accept `status`.
export const toAgreementKeyPayload = (values: AgreementKeyFormValues) => ({
  agreement_name: values.keyName.trim(),
  allowed_ai_credits: parseInteger(values.aiCredits, 0),
  allowed_institute_count: parseInteger(values.branchCount, 0),
  allowed_storage_limit_mb: toStorageMb(values.storageLimitLabel),
  allowed_user_limit: parseInteger(values.userLimit, 0),
  billing_model: "custom_contract",
  commercial_metadata: {},
  ...(values.issuedAt ? { contract_start_date: values.issuedAt } : {}),
  ...(values.expiresAt ? { expiry_at: values.expiresAt } : {}),
  max_usage_limit: 1,
  metadata: {},
});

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
    await BaseApi.post(subscriptionBillingEndpoints.agreementKeys, toAgreementKeyPayload(payload)),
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
        toAgreementKeyPayload(payload),
      ),
    ),
  );

export const updateAgreementKeyStatusRequest = (id: string, status: string, reason?: string) =>
  BaseApi.patch(`${subscriptionBillingEndpoints.agreementKeys}/${id}/status`, { reason, status });

export const deleteAgreementKeyRequest = (
  id: string,
  reason = "Deleted from Subscription Billing.",
) =>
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
