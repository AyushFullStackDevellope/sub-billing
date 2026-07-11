import React from "react";
import { useTranslation } from "react-i18next";

export type PendingDeleteItem =
  | { id: string; label: string; type: "agreement-key" }
  | { id: string; label: string; type: "coupon-code" }
  | { id: string; label: string; type: "subscription-plan" };

export type PendingRevokeItem = { id: string; label: string };

interface UseSubscriptionBillingDeleteActionsProps {
  agreementKeys: {
    deleteAgreementKey: (id: string) => Promise<void>;
    revokeAgreementKey: (id: string) => Promise<void>;
  };
  couponCodes: { deleteCouponCode: (id: string) => Promise<void> };
  subscriptionPlans: { deleteSubscriptionPlan: (id: string) => Promise<void> };
}

export const useSubscriptionBillingDeleteActions = ({
  agreementKeys,
  couponCodes,
  subscriptionPlans,
}: UseSubscriptionBillingDeleteActionsProps) => {
  const { t } = useTranslation();
  const [pendingDelete, setPendingDelete] = React.useState<PendingDeleteItem | null>(null);
  const [pendingRevoke, setPendingRevoke] = React.useState<PendingRevokeItem | null>(null);

  const closeDeleteConfirmation = React.useCallback(() => {
    setPendingDelete(null);
  }, []);

  const closeRevokeConfirmation = React.useCallback(() => {
    setPendingRevoke(null);
  }, []);

  const confirmDelete = React.useCallback(async () => {
    if (!pendingDelete) {
      return;
    }

    try {
      if (pendingDelete.type === "subscription-plan") {
        await subscriptionPlans.deleteSubscriptionPlan(pendingDelete.id);
      }

      if (pendingDelete.type === "coupon-code") {
        await couponCodes.deleteCouponCode(pendingDelete.id);
      }

      if (pendingDelete.type === "agreement-key") {
        await agreementKeys.deleteAgreementKey(pendingDelete.id);
      }

      setPendingDelete(null);
    } catch {
      // Toast is handled in the hook; keep confirmation open so the user can retry.
    }
  }, [agreementKeys, couponCodes, pendingDelete, subscriptionPlans]);

  const confirmRevoke = React.useCallback(async () => {
    if (!pendingRevoke) {
      return;
    }

    try {
      await agreementKeys.revokeAgreementKey(pendingRevoke.id);
      setPendingRevoke(null);
    } catch {
      // Toast is handled in the hook; keep confirmation open so the user can retry.
    }
  }, [agreementKeys, pendingRevoke]);

  const deleteConfirmationLabel = React.useMemo(() => {
    return t("app.subscriptionBilling.deleteConfirm.description", {
      label: pendingDelete?.label ?? t("app.subscriptionBilling.deleteConfirm.fallbackItem"),
    });
  }, [pendingDelete?.label, t]);

  const revokeConfirmationLabel = React.useMemo(() => {
    return t("app.subscriptionBilling.revokeConfirm.description", {
      label: pendingRevoke?.label ?? t("app.subscriptionBilling.revokeConfirm.fallbackItem"),
    });
  }, [pendingRevoke?.label, t]);

  return {
    pendingDelete,
    setPendingDelete,
    pendingRevoke,
    setPendingRevoke,
    closeDeleteConfirmation,
    closeRevokeConfirmation,
    confirmDelete,
    confirmRevoke,
    deleteConfirmationLabel,
    revokeConfirmationLabel,
  };
};
