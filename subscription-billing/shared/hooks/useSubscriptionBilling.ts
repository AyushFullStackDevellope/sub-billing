/**
 * useSubscriptionBilling
 *
 * Holds modal visibility state for the Subscription Billing page.
 * Active tab is derived from the route; data fetching stays in the resource-specific hooks.
 */
import React from "react";

export const useSubscriptionBilling = () => {
  const [isCouponModalOpen, setIsCouponModalOpen] = React.useState(false);
  const [isAgreementKeyModalOpen, setIsAgreementKeyModalOpen] = React.useState(false);

  return {
    closeAgreementKeyModal: () => setIsAgreementKeyModalOpen(false),
    closeCouponModal: () => setIsCouponModalOpen(false),
    isAgreementKeyModalOpen,
    isCouponModalOpen,
    openAgreementKeyModal: () => setIsAgreementKeyModalOpen(true),
    openCouponModal: () => setIsCouponModalOpen(true),
  };
};
