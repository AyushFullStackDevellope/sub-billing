import { KeyRound, Percent, ReceiptText } from "lucide-react";
import React from "react";

interface CreateSubscriptionBillingOptionsParams {
  onCreateAgreementKey: () => void;
  onCreateCoupon: () => void;
  onCreatePlan: () => void;
}

export const createSubscriptionBillingOptions = ({
  onCreateAgreementKey,
  onCreateCoupon,
  onCreatePlan,
}: CreateSubscriptionBillingOptionsParams) => [
  {
    id: "subscription-plan",
    description: "Define plans, pricing, and feature access",
    icon: React.createElement(ReceiptText, { size: 34 }),
    label: "Subscription Plans",
    onSelect: onCreatePlan,
  },
  {
    id: "coupon-code",
    description: "Create discount codes and promotional offers",
    icon: React.createElement(Percent, { size: 34 }),
    label: "Coupon Code",
    onSelect: onCreateCoupon,
  },
  {
    id: "agreement-key",
    description: "Create agreement keys",
    icon: React.createElement(KeyRound, { size: 34 }),
    label: "Agreement Keys",
    onSelect: onCreateAgreementKey,
  },
];
