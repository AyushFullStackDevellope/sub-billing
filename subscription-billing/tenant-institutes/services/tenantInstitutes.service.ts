/* eslint-disable unused-imports/no-unused-vars */

import BaseApi from "../../../../../services/base-api";
import * as SharedApi from "../../shared/services/subscriptionBillingApi";
import {
  ApiTenantSubscription,
  SubscriptionBillingListQuery,
} from "../../shared/services/subscriptionBillingApi";
import { AssignedUser, TenantInstituteSubscription } from "../types/tenantInstitutes.types";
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

export const emptyAssignedUser = (): AssignedUser => ({
  avatarUrl: null,
  email: "",
  id: "",
  name: "",
  phone: "",
});

export const normalizeAssignedUser = (value: unknown): AssignedUser | null => {
  if (typeof value === "string" && value.trim()) {
    return {
      avatarUrl: null,
      email: "",
      id: "",
      name: value.trim(),
      phone: "",
    };
  }

  const record = getRecord(value);
  const user: AssignedUser = {
    avatarUrl: getString(record.avatar_url ?? record.avatarUrl) || null,
    email: getString(record.email),
    id: getString(record.id ?? record.user_id ?? record.userId),
    name: getString(record.name ?? record.full_name ?? record.fullName),
    phone: getString(record.phone),
  };

  return user.id || user.name || user.email || user.phone ? user : null;
};

export const normalizeAssignedUsers = (record: ApiTenantSubscription): AssignedUser[] => {
  const metadata = getRecord(record.metadata);
  const candidateArrays = [
    record.assigned_users,
    record.assignedUsers,
    metadata.assigned_users,
    metadata.assignedUsers,
  ];
  const assignedUsers = candidateArrays
    .find((value): value is unknown[] => Array.isArray(value) && value.length > 0)
    ?.map(normalizeAssignedUser)
    .filter((user): user is AssignedUser => Boolean(user));

  if (assignedUsers?.length) {
    return assignedUsers;
  }

  const singleUser = normalizeAssignedUser(record.assignedUser);
  if (singleUser) {
    return [singleUser];
  }

  const legacyUser = normalizeAssignedUser({
    avatar_url: metadata.assigned_user_avatar_url,
    email: metadata.assigned_user_email,
    id: metadata.assigned_user_id,
    name: metadata.assigned_user_name,
    phone: metadata.assigned_user_phone,
  });

  return legacyUser ? [legacyUser] : [];
};

export const mapTenantSubscriptionStatus = (
  status: string | null | undefined,
): TenantInstituteSubscription["status"] => {
  const normalizedStatus = String(status ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  if (normalizedStatus === "trial" || normalizedStatus === "trial_active") {
    return "trial";
  }

  if (
    normalizedStatus === "active" ||
    normalizedStatus === "canceled" ||
    normalizedStatus === "cancelled" ||
    normalizedStatus === "expired" ||
    normalizedStatus === "inactive" ||
    normalizedStatus === "past_due" ||
    normalizedStatus === "revoked"
  ) {
    return normalizedStatus;
  }

  return "inactive";
};

export const mapTenantInstitute = (record: ApiTenantSubscription): TenantInstituteSubscription => {
  const planSnapshot = record.commercial_snapshot?.plan;
  const assignedUsers = normalizeAssignedUsers(record);
  const assignedUser = assignedUsers[0] ?? emptyAssignedUser();

  return {
    id: String(record.id ?? record.tenant_subscription_id),
    assignedUser,
    assignedUsers,
    billingEmail: record.metadata?.billing_email ?? "-",
    billingPhone: record.metadata?.billing_phone ?? "-",
    city: record.metadata?.city ?? "",
    instituteId: String(record.institute_id ?? record.metadata?.institute_id ?? record.id ?? ""),
    instituteName:
      record.metadata?.institute_name ??
      record.institute?.name ??
      String(record.institute_id ?? ""),
    instituteSubtype: record.metadata?.institute_subtype ?? "-",
    instituteType: record.metadata?.institute_type ?? "-",
    isActive: record.metadata?.deactivated_at ? false : (record.metadata?.is_active ?? true),
    planName: planSnapshot?.plan_name ?? record.plan?.planName ?? "-",
    registrationDate: getDateOnly(record.metadata?.registration_date),
    renewalDate: getDateOnly(record.end_at),
    signupProgress: record.metadata?.signup_progress ?? "-",
    state: record.metadata?.state ?? "",
    status: mapTenantSubscriptionStatus(record.subscription_status),
    tenantId: String(record.tenant_id ?? record.metadata?.tenant_id ?? ""),
    tenantName:
      record.metadata?.tenant_name ?? record.tenant?.name ?? String(record.tenant_id ?? ""),
    tenantType: record.metadata?.tenant_type ?? record.metadata?.tenant_name ?? "-",
    updatedAt: getDateOnly(record.metadata?.updated_at),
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

export const assignTenantInstituteUsersRequest = async (
  tenantId: string,
  instituteId: string,
  userIds: string[],
): Promise<TenantInstituteSubscription> =>
  mapTenantInstitute(
    unwrapData<ApiTenantSubscription>(
      await BaseApi.put(subscriptionBillingEndpoints.tenantAssignedUsers(tenantId, instituteId), {
        user_ids: userIds,
      }),
    ),
  );

export const getSignupProgressRequest = (tenantId: string, instituteId: string) =>
  BaseApi.get(subscriptionBillingEndpoints.tenantSignupProgress(tenantId, instituteId));

export const createSupportActionRequest = (
  tenantId: string,
  instituteId: string,
  payload: Record<string, unknown>,
) => BaseApi.post(subscriptionBillingEndpoints.tenantSupportAction(tenantId, instituteId), payload);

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
