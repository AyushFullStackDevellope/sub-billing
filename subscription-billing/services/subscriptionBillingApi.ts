import type {
  AgreementKey,
  CouponCode,
  SubscriptionPlan,
  TenantInstituteSubscription,
} from "../types/subscriptionBilling.types";
import {
  DUMMY_AGREEMENT_KEYS,
  DUMMY_COUPON_CODES,
  DUMMY_SUBSCRIPTION_PLANS,
} from "../utils/subscriptionBilling.constants";

export const listTenantsInstitutesRequest = async (): Promise<TenantInstituteSubscription[]> => [];

export const listSubscriptionPlansRequest = async (): Promise<SubscriptionPlan[]> =>
  DUMMY_SUBSCRIPTION_PLANS;

export const listCouponCodesRequest = async (): Promise<CouponCode[]> => DUMMY_COUPON_CODES;

export const listAgreementKeysRequest = async (): Promise<AgreementKey[]> => DUMMY_AGREEMENT_KEYS;
