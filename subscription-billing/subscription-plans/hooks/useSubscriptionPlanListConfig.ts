import type { ChipProps } from "@mui/material/Chip";
import React from "react";
import { useTranslation } from "react-i18next";

import type { ListingAction, ListingTableColumn } from "../../../../../components/listing/index";
import sharedStyles from "../../shared/styles/SubscriptionBilling.module.css";
import {
  formatSubscriptionCurrency,
  getSubscriptionStatusBadgeTone,
  getSubscriptionStatusLabel,
} from "../../shared/utils/subscriptionBilling.transforms";
import type { SubscriptionPlan } from "../types/subscriptionPlans.types";

export interface UseSubscriptionPlanListConfigParams {
  canDelete?: boolean;
  canEdit?: boolean;
  onDelete?: (item: SubscriptionPlan) => void;
  onEdit?: (item: SubscriptionPlan) => void;
  onView?: (item: SubscriptionPlan) => void;
}

const getStatusChipProps = (value: string): Partial<ChipProps> => {
  const tone = getSubscriptionStatusBadgeTone(value);
  const toneClassName =
    tone === "success"
      ? sharedStyles.statusBadgeActive
      : tone === "danger"
        ? sharedStyles.statusBadgeDanger
        : tone === "warning"
          ? sharedStyles.statusBadgeWarning
          : sharedStyles.statusBadgeNeutral;

  return {
    className: `${sharedStyles.statusBadge} ${toneClassName}`,
  };
};

export const useSubscriptionPlanListConfig = ({
  canDelete = true,
  canEdit = true,
  onDelete,
  onEdit,
  onView,
}: UseSubscriptionPlanListConfigParams) => {
  const { t } = useTranslation();

  const columns = React.useMemo<ListingTableColumn<SubscriptionPlan>[]>(
    () => [
      {
        key: "name",
        header: t("app.subscriptionBilling.plans.columns.name"),
        type: "string",
        getValue: (item) => item.name,
        textTone: "primary",
        width: "minmax(150px, 1fr)",
      },
      {
        key: "monthlyPrice",
        header: t("app.subscriptionBilling.plans.columns.basePriceMonthly"),
        type: "string",
        getValue: (item) => formatSubscriptionCurrency(item.monthlyPriceCents, item.currency),
        textTone: "secondary",
        width: "minmax(150px, 0.9fr)",
      },
      {
        key: "yearlyPrice",
        header: t("app.subscriptionBilling.plans.columns.basePriceYearly"),
        type: "string",
        getValue: (item) => formatSubscriptionCurrency(item.yearlyPriceCents, item.currency),
        textTone: "secondary",
        width: "minmax(150px, 0.9fr)",
      },
      {
        key: "defaultStorage",
        header: t("app.subscriptionBilling.plans.columns.defaultStorage"),
        type: "string",
        getValue: (item) => item.defaultStorageLabel,
        textTone: "secondary",
        width: "minmax(160px, 0.95fr)",
      },
      {
        key: "defaultPeople",
        header: t("app.subscriptionBilling.plans.columns.defaultPeople"),
        type: "number",
        getValue: (item) => item.defaultPeopleLimit,
        width: "minmax(150px, 0.9fr)",
      },
      {
        key: "status",
        header: t("app.subscriptionBilling.plans.columns.status"),
        type: "chip",
        getValue: (item) => getSubscriptionStatusLabel(item.status, t),
        chipProps: (item) => getStatusChipProps(item.status),
        width: "minmax(110px, 0.72fr)",
      },
    ],
    [t],
  );

  const actions = React.useMemo<ListingAction<SubscriptionPlan>[]>(
    () => [
      {
        id: "view",
        label: t("app.subscriptionBilling.actions.view"),
        priority: "primary",
        onClick: onView ?? (() => undefined),
      },
      {
        id: "edit",
        label: t("app.subscriptionBilling.actions.edit"),
        hidden: () => !canEdit,
        onClick: onEdit ?? (() => undefined),
      },
      {
        id: "delete",
        label: t("app.subscriptionBilling.actions.delete"),
        hidden: () => !canDelete,
        onClick: onDelete ?? (() => undefined),
      },
    ],
    [canDelete, canEdit, onDelete, onEdit, onView, t],
  );

  return { actions, columns };
};
