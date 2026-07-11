import React from "react";
import { useTranslation } from "react-i18next";

import type {
  SubscriptionPlanFormController,
  SubscriptionPlanOptionKind,
} from "../types/subscriptionPlanForm.types";

type PendingDeleteAction =
  | {
      type: "option";
      kind: SubscriptionPlanOptionKind;
      id: string;
      label: string;
    }
  | {
      type: "pricing";
      id: string;
      label: string;
    }
  | {
      type: "feature";
      id: string;
      label: string;
    };

export const useSubscriptionPlanCreateActions = (controller: SubscriptionPlanFormController) => {
  const { t } = useTranslation();
  const [pendingDelete, setPendingDelete] = React.useState<PendingDeleteAction | null>(null);

  const optionKindLabel = React.useMemo<Record<SubscriptionPlanOptionKind, string>>(
    () => ({
      ai: t("app.subscriptionBilling.createPlan.deleteConfirm.optionKind.ai"),
      storage: t("app.subscriptionBilling.createPlan.deleteConfirm.optionKind.storage"),
      user: t("app.subscriptionBilling.createPlan.deleteConfirm.optionKind.user"),
    }),
    [t],
  );

  const controllerWithDeleteConfirmation = React.useMemo<SubscriptionPlanFormController>(
    () => ({
      ...controller,
      deleteOption: (kind, optionId) => {
        const field =
          kind === "storage"
            ? "storageOptions"
            : kind === "user"
              ? "userLimitOptions"
              : "aiCreditOptions";
        const option = controller.values[field].find((item) => item.id === optionId);

        setPendingDelete({
          type: "option",
          kind,
          id: optionId,
          label: option?.displayLabel || optionKindLabel[kind],
        });
      },
      deletePricingOption: (pricingOptionId) => {
        const pricingIndex = controller.values.pricingOptions.findIndex(
          (pricingOption) => pricingOption.id === pricingOptionId,
        );

        setPendingDelete({
          type: "pricing",
          id: pricingOptionId,
          label:
            pricingIndex >= 0
              ? t("app.subscriptionBilling.createPlan.pricing.sectionTitle", {
                  index: pricingIndex + 2,
                })
              : t("app.subscriptionBilling.createPlan.deleteConfirm.pricingOption"),
        });
      },
      removeFeature: (featureId) => {
        const feature = controller.values.features.find((item) => item.id === featureId);

        setPendingDelete({
          type: "feature",
          id: featureId,
          label: feature?.label || t("app.subscriptionBilling.createPlan.deleteConfirm.feature"),
        });
      },
    }),
    [controller, optionKindLabel, t],
  );

  const closeDeleteConfirmation = React.useCallback(() => {
    setPendingDelete(null);
  }, []);

  const confirmDelete = React.useCallback(() => {
    if (!pendingDelete) {
      return;
    }

    if (pendingDelete.type === "option") {
      controller.deleteOption(pendingDelete.kind, pendingDelete.id);
    }

    if (pendingDelete.type === "pricing") {
      controller.deletePricingOption(pendingDelete.id);
    }

    if (pendingDelete.type === "feature") {
      controller.removeFeature(pendingDelete.id);
    }

    setPendingDelete(null);
  }, [controller, pendingDelete]);

  return {
    pendingDelete,
    controllerWithDeleteConfirmation,
    closeDeleteConfirmation,
    confirmDelete,
  };
};
