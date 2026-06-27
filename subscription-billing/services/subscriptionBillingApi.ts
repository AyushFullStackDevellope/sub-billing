import BaseApi from "../../../../services/base-api";
import type {
  AgreementKey,
  AgreementKeyFormValues,
  CouponCode,
  CouponCodeFormValues,
  SubscriptionPlan,
  SubscriptionPlanFormValues,
  TenantInstituteSubscription,
} from "../types/subscriptionBilling.types";

const subscriptionBillingEndpoints = {
  agreementKeys: "/admin/subscription/agreement-keys",
  coupons: "/admin/subscription/coupons",
  plans: "/admin/subscription/plans",
  tenants: "/admin/subscription/tenants",
} as const;

type ApiListEnvelope<T> =
  | T[]
  | {
      data?: T[];
      items?: T[];
      rows?: T[];
      results?: T[];
      error?: unknown;
    };

type ApiListEnvelopeObject<T> = Exclude<ApiListEnvelope<T>, T[]>;

const unwrapList = <T>(response: ApiListEnvelope<T> | unknown): T[] => {
  if (Array.isArray(response)) {
    return response;
  }

  if (!response || typeof response !== "object") {
    return [];
  }

  const envelope = response as ApiListEnvelopeObject<T>;

  if ("error" in envelope && envelope.error) {
    return [];
  }

  return envelope.data ?? envelope.items ?? envelope.rows ?? envelope.results ?? [];
};

// TODO(EPIC-6 backend): Tenants endpoint returns empty array until backend is live.
export const listTenantsInstitutesRequest = async (): Promise<TenantInstituteSubscription[]> => {
  try {
    return unwrapList<TenantInstituteSubscription>(await BaseApi.get(subscriptionBillingEndpoints.tenants));
  } catch {
    return [];
  }
};

export const listSubscriptionPlansRequest = async (): Promise<SubscriptionPlan[]> =>
  unwrapList<SubscriptionPlan>(await BaseApi.get(subscriptionBillingEndpoints.plans));

export const listCouponCodesRequest = async (): Promise<CouponCode[]> =>
  unwrapList<CouponCode>(await BaseApi.get(subscriptionBillingEndpoints.coupons));

export const listAgreementKeysRequest = async (): Promise<AgreementKey[]> =>
  unwrapList<AgreementKey>(await BaseApi.get(subscriptionBillingEndpoints.agreementKeys));

export const createSubscriptionPlanRequest = (payload: SubscriptionPlanFormValues) =>
  BaseApi.post(subscriptionBillingEndpoints.plans, payload);

export const createCouponCodeRequest = (payload: CouponCodeFormValues) =>
  BaseApi.post(subscriptionBillingEndpoints.coupons, payload);

export const createAgreementKeyRequest = (payload: AgreementKeyFormValues) =>
  BaseApi.post(subscriptionBillingEndpoints.agreementKeys, payload);

export const updateSubscriptionPlanRequest = (id: string, payload: SubscriptionPlanFormValues) =>
  BaseApi.put(`${subscriptionBillingEndpoints.plans}/${id}`, payload);

export const updateCouponCodeRequest = (id: string, payload: CouponCodeFormValues) =>
  BaseApi.put(`${subscriptionBillingEndpoints.coupons}/${id}`, payload);

export const updateAgreementKeyRequest = (id: string, payload: AgreementKeyFormValues) =>
  BaseApi.put(`${subscriptionBillingEndpoints.agreementKeys}/${id}`, payload);

export const deleteSubscriptionPlanRequest = (id: string) =>
  BaseApi.delete(`${subscriptionBillingEndpoints.plans}/${id}`);

export const deleteCouponCodeRequest = (id: string) =>
  BaseApi.delete(`${subscriptionBillingEndpoints.coupons}/${id}`);

export const deleteAgreementKeyRequest = (id: string) =>
  BaseApi.delete(`${subscriptionBillingEndpoints.agreementKeys}/${id}`);

export const revokeAgreementKeyRequest = (id: string) =>
  BaseApi.post(`${subscriptionBillingEndpoints.agreementKeys}/${id}/revoke`, {});
