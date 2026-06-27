import React from "react";

import type { SubscriptionBillingTabId } from "../types/subscriptionBilling.types";
import { SUBSCRIPTION_BILLING_TABS } from "../utils/subscriptionBilling.constants";

export const useSubscriptionBilling = (
  initialTab: SubscriptionBillingTabId = SUBSCRIPTION_BILLING_TABS[0].id,
) => {
  const [activeTab, setActiveTab] = React.useState<SubscriptionBillingTabId>(
    initialTab,
  );
  const [isCouponModalOpen, setIsCouponModalOpen] = React.useState(false);
  const [isAgreementKeyModalOpen, setIsAgreementKeyModalOpen] = React.useState(false);

  return {
    activeTab,
    closeAgreementKeyModal: () => setIsAgreementKeyModalOpen(false),
    closeCouponModal: () => setIsCouponModalOpen(false),
    isAgreementKeyModalOpen,
    isCouponModalOpen,
    openAgreementKeyModal: () => setIsAgreementKeyModalOpen(true),
    openCouponModal: () => setIsCouponModalOpen(true),
    setActiveTab,
  };
};
