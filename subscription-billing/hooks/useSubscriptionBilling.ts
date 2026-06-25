import React from "react";

import type {
  AgreementKey,
  CouponCode,
  SubscriptionBillingTabId,
  SubscriptionPlan,
  TenantInstituteSubscription,
} from "../types/subscriptionBilling.types";
import { SUBSCRIPTION_BILLING_TABS } from "../utils/subscriptionBilling.constants";

export const useSubscriptionBilling = () => {
  const [activeTab, setActiveTab] = React.useState<SubscriptionBillingTabId>(
    SUBSCRIPTION_BILLING_TABS[0].id,
  );
  const [isCouponModalOpen, setIsCouponModalOpen] = React.useState(false);
  const [isAgreementKeyModalOpen, setIsAgreementKeyModalOpen] = React.useState(false);
  const [tenantSubscription, setTenantSubscription] =
    React.useState<TenantInstituteSubscription | null>(null);
  const [auditTarget, setAuditTarget] = React.useState<
    TenantInstituteSubscription | SubscriptionPlan | CouponCode | AgreementKey | null
  >(null);

  return {
    activeTab,
    auditTarget,
    closeAgreementKeyModal: () => setIsAgreementKeyModalOpen(false),
    closeAuditTimeline: () => setAuditTarget(null),
    closeCouponModal: () => setIsCouponModalOpen(false),
    closeTenantSubscription: () => setTenantSubscription(null),
    isAgreementKeyModalOpen,
    isCouponModalOpen,
    openAgreementKeyModal: () => setIsAgreementKeyModalOpen(true),
    openAuditTimeline: setAuditTarget,
    openCouponModal: () => setIsCouponModalOpen(true),
    openTenantSubscription: setTenantSubscription,
    setActiveTab,
    tenantSubscription,
  };
};
